"""Build the /sphinx explorer from tools/sphinx/raw/ (see download.py). Offline.

Writes:
  source/assets/json/sphinx.json  explorer data (plus the sphinx-doc/sphinx issue/PR chart)
  source/_sphinx/<package>.md     one page per package (collection, /sphinx/<package>)
  source/sphinx/<category>.md     category landing pages
  source/sphinx/index.md          overview: top packages, categories, how it's ranked
  source/sphinx/stats.md          charts
  source/sphinx/packages.md       explorer: search and filter every package

    python tools/sphinx/build.py
"""
import argparse
import bisect
import html
import json
import math
import re
import sys
from collections import Counter
from datetime import date, datetime, timedelta
from pathlib import Path
from typing import NamedTuple

import yaml
from jinja2 import Environment, FileSystemLoader

sys.path.insert(0, str(Path(__file__).parent))
from common import RAW_DIR, PROJECTS_FILE, TOOL_DIR, normalize, parse_project_urls, github_repo, urls_missing, repo_overrides, package_repo, parse_requirement  # noqa: E402

REPO_ROOT = TOOL_DIR.parent.parent
SOURCE = REPO_ROOT / "source"

TYPE_LABELS = {"extension": "extension", "theme": "theme", "domain": "domain", "other": "tool"}
# categories that just restate a type; cards show the next category instead
TYPE_CATEGORIES = {"theme": "themes", "domain": "domains"}
# packages with only the bare "Framework :: Sphinx" classifier are often projects
# that merely document themselves with Sphinx; keep them only if they say otherwise
RELEVANT_RE = re.compile(r"sphinx|docutils|restructured|\brst\b|\brest\b|docstrings?|theme", re.I)
INACTIVE = "Development Status :: 7 - Inactive"
# no release or push in this many years: no page or ranking, just an inactive card in the explorer
DORMANT_YEARS = 5
INACTIVE_REASONS = {
    "pypi": "Marked inactive on PyPI",
    "archived": "GitHub repository archived",
    "dormant": f"No release or commit in {DORMANT_YEARS}+ years",
}
# rows in each leaderboard table on /sphinx
INDEX_TOP = 8
# "new this year": first released within this many days
NEW_DAYS = 365
# "growing fastest": the last GROWTH_RECENT weeks against the GROWTH_PRIOR weeks before, for packages
# at GROWTH_FLOOR+ downloads a month that are at least GROWTH_MIN_AGE days old
GROWTH_RECENT, GROWTH_PRIOR = 4, 12
GROWTH_FLOOR = 5_000
GROWTH_MIN_AGE = 182
# packages /sphinx/packages renders before sphinx.js loads and lists them all
EXPLORER_TOP = 48
# top packages named on each category card on /sphinx
CATEGORY_TOP = 3
RELATED = 6
CATEGORY_SHOWN = 10  # cards on a category page; the explorer lists the rest
# days between points in the issue/PR history chart
HISTORY_STEP = 7


# --- per-package fields -------------------------------------------------------

def official(slug, repo, override=None):
    """In the sphinx-doc GitHub org. The repo name has to match the package, since any
    package can link to sphinx-doc/sphinx from its PyPI page."""
    if override is not None:
        return bool(override)
    if not repo:
        return False
    owner, _, name = repo.partition("/")
    return owner == "sphinx-doc" and normalize(name) == slug


def package_type(classifiers, override=None, slug=""):
    if override:
        return override
    if any(c.startswith("Framework :: Sphinx :: Theme") for c in classifiers):
        return "theme"
    # domains are extensions too, but the more specific label is more useful.
    # The Domain classifier is newer, so older domains only say so in their name.
    if any(c.startswith("Framework :: Sphinx :: Domain") for c in classifiers) or re.search(r"domain$", slug):
        return "domain"
    if any(c.startswith("Framework :: Sphinx :: Extension") for c in classifiers):
        return "extension"
    return "other"


def clean_license(row):
    """Short license name. Some packages paste the whole license text into the field."""
    if (row.get("license_expression") or "").strip():
        return row["license_expression"].strip()
    text = (row.get("license") or "").strip()
    if text and len(text) <= 40 and "\n" not in text and text.upper() not in ("UNKNOWN", "OTHER"):
        return text
    for c in row.get("classifiers") or []:
        if c.startswith("License :: ") and not c.endswith(":: Other/Proprietary License"):
            name = c.split(" :: ")[-1]
            return name.replace(" License", "").replace("OSI Approved", "").strip() or None
    return None


MARKUP = [
    (re.compile(r"\[([^\]]+)\]\([^)]*\)"), r"\1"),   # [text](url)
    (re.compile(r"`([^`<]+?)\s*<[^>]+>`_{1,2}"), r"\1"),  # `text <url>`_
    (re.compile(r":[\w:-]+:`([^`]+)`"), r"\1"),          # :role:`text`
    (re.compile(r"`{1,2}([^`]+)`{1,2}"), r"\1"),         # `code`, ``code``
    (re.compile(r"\*\*([^*]+)\*\*|__([^_]+)__"), lambda m: m.group(1) or m.group(2)),  # **bold**
]


def plain(text):
    """PyPI summaries are plain text, but some carry Markdown or reST markup; keep the words."""
    for pattern, repl in MARKUP:
        text = pattern.sub(repl, text)
    return re.sub(r"\s+", " ", text).strip()


def links(row, slug, repo):
    urls = parse_project_urls(row)
    out = {"pypi": f"https://pypi.org/project/{slug}/"}
    for label, url in urls.items():
        if re.search(r"doc", label, re.I) and "docs" not in out:
            out["docs"] = url
    if repo:
        out["repo"] = f"https://github.com/{repo}"
    else:
        for label, url in urls.items():
            if re.search(r"source|code|repo", label, re.I) or re.search(r"gitlab|bitbucket|codeberg", url):
                out["repo"] = url
                break
    home = urls.get("Homepage") or urls.get("homepage") or urls.get("Home")
    if "docs" not in out and home and home != out.get("repo"):
        out["docs"] = home
    return out


DOWNLOAD_POINTS = ((500_000, 5), (100_000, 4), (10_000, 3), (1_000, 2), (300, 1))
# days since the latest release or push: going quiet costs little at first, then a lot
ACTIVITY_POINTS = ((365, 4), (730, 3), (1460, 1))


SPHINX_CLASSIFIERS = {"extension": "Extension", "theme": "Theme", "domain": "Domain"}


def sphinx_classifier(ptype, classifiers):
    """The Sphinx classifier the package should declare for its type, and whether it does."""
    specific = SPHINX_CLASSIFIERS.get(ptype)
    if specific:
        return f"Framework :: Sphinx :: {specific}", any(c.startswith("Framework :: Sphinx :: ") for c in classifiers)
    return "Framework :: Sphinx", "Framework :: Sphinx" in classifiers


def source_problem(pkg, row):
    """"gone" if PyPI's repository link is dead, "missing" if PyPI has none, else None."""
    if pkg.get("repo_gone") or pkg.get("pypi_repo_gone"):
        return "gone"
    # download.py repairs label-only project_urls; if that failed, the link exists on PyPI,
    # so don't claim it's missing
    if not urls_missing(row) and ("repo" not in pkg["links"] or pkg.get("repo_override")):
        return "missing"
    return None


def missing_metadata(pkg, row):
    """What the package lacks on PyPI for the metadata point."""
    missing = []
    if not sphinx_classifier(pkg["type"], pkg["classifiers"])[1]:
        missing.append("Sphinx classifier")
    if source_problem(pkg, row):
        missing.append("source link")
    return missing


DOWNLOAD_SCALE = (100, 2_000_000)  # the downloads number line's ends (log scale)
ACTIVITY_SCALE = 6 * 365  # the activity number line spans this many days back to today


def score_scale(table, position, labels):
    """A number line for a score signal on its package page: ticks at each point threshold,
    track segments between them (each shaded by its tier's share of the signal's points, the same
    on every page), and the package's marker. `position` maps a threshold or the
    package's value to 0-100 (left to right); `table` is ((threshold, points), ...)."""
    top = max(p for _, p in table)
    stops = sorted((position(limit), p) for limit, p in table)
    edges = [0] + [pos for pos, _ in stops] + [100]
    tiers = [0] + [p for _, p in stops]
    segments = [{"from": round(a, 1), "width": round(b - a, 1), "shade": round(5 * p / top)}
                for a, b, p in zip(edges, edges[1:], tiers)]
    ticks = [{"pos": round(pos, 1), "label": labels[p]} for pos, p in stops]
    return {"segments": segments, "ticks": ticks}


def score_parts(downloads, active, today, active_kind="activity", missing=()):
    """The score's three signals, as shown on each package page. Documented on /sphinx."""
    def points(value, table, better=lambda v, limit: v >= limit):
        return next((p for limit, p in table if better(value, limit)), 0)

    def next_step(value, table, noun):
        limit = next((limit for limit, p in reversed(table) if value < limit), None)
        return f"{human(limit)}+ {noun} for the next point" if limit else None

    dl = points(downloads, DOWNLOAD_POINTS)
    days = (today - active).days if active else None
    act = 0 if days is None else points(days, ACTIVITY_POINTS, lambda v, limit: v < limit)
    act_value = f"{active_kind.capitalize()} in {active.strftime('%b %Y')}" if active else "No release date"

    lo, hi = (math.log10(v) for v in DOWNLOAD_SCALE)
    dl_pos = lambda v: 100 * min(1, max(0, (math.log10(max(v, 1)) - lo) / (hi - lo)))
    dl_scale = score_scale(DOWNLOAD_POINTS, dl_pos, {p: human(limit) for limit, p in DOWNLOAD_POINTS})
    dl_scale["marker"] = round(dl_pos(downloads), 1)
    # right is now: days back from today, so a smaller threshold sits further right
    act_pos = lambda d: 100 * (1 - min(d, ACTIVITY_SCALE) / ACTIVITY_SCALE)
    act_scale = score_scale(ACTIVITY_POINTS, act_pos, {p: f"{d // 365}y" for d, p in ACTIVITY_POINTS})
    act_scale["ticks"].append({"pos": 100, "label": "now"})
    act_scale["marker"] = None if days is None else round(act_pos(days), 1)
    return [
        {"label": "Downloads", "value": f"{human(downloads)} in the last 30 days", "short": human(downloads),
         "points": dl, "max": 5,
         "next": next_step(downloads, DOWNLOAD_POINTS, "downloads"), "scale": dl_scale},
        {"label": "Latest activity", "value": act_value, "short": active.strftime("%b %Y") if active else "-",
         "points": act, "max": 4,
         "next": None if act == 4 else "a release or push to earn all 4 points", "scale": act_scale},
        {"label": "PyPI metadata", "value": "No " + " or ".join(missing) if missing
         else "Sphinx classifier and source link", "short": f"{2 - len(missing)}/2",
         "points": int(not missing), "max": 1,
         "next": "the listing tips below show how to earn the point" if missing else None},
    ]


def score(downloads, active, today, missing=()):
    """0-10: downloads (0-5) + recency of the latest release or push (0-4)
    + a Sphinx classifier and source link on PyPI (0-1)."""
    return sum(p["points"] for p in score_parts(downloads, active, today, missing=missing))


def dormant(active, today):
    """No release or push (`active`) in DORMANT_YEARS; unknown dates don't count."""
    return bool(active) and (today - active).days > DORMANT_YEARS * 365.25


def latest_activity(pkg):
    """The package's latest release or push to its repository, whichever is newer."""
    return max(filter(None, (pkg["released"], pkg["pushed"])), default=None)


# downloads over the last 30 days a package page needs to be indexed; long-dead packages
# still get 50-100 a month from mirrors and bots, so thin pages below this get noindex
INDEXABLE_MIN_DOWNLOADS = 300


def indexable(pkg):
    """Whether the package page is worth a search engine's time."""
    return bool(pkg["summary"]) and pkg["downloads"] >= INDEXABLE_MIN_DOWNLOADS


# --- maintainer tips ------------------------------------------------------------


def maintainer_tips(pkg, row, override_type=None):
    """Metadata fixes that would improve the package's listing here and on PyPI:
    a list of {"title", "text", "snippet"} (snippet is pyproject.toml)."""
    tips = []

    source = source_problem(pkg, row)
    if source == "gone":
        tips.append({
            "title": "Fix the source link",
            "text": "The GitHub repository linked from PyPI doesn't exist or isn't public."
                    + (" The project now lives at the repository below." if pkg.get("pypi_repo_gone") else ""),
            "snippet": '[project.urls]\nSource = "'
                       + (pkg["links"]["repo"] if pkg.get("pypi_repo_gone") else "https://<host>/<owner>/<repo>") + '"',
        })
    elif source == "missing":
        tips.append({
            "title": "Link the source code",
            "text": "PyPI lists no repository URL"
                    + ("." if pkg.get("repo_override") else ", so activity and the Source link can't be shown."),
            "snippet": '[project.urls]\nSource = "https://github.com/<owner>/<repo>"',
        })

    specific = SPHINX_CLASSIFIERS.get(pkg["type"])
    classified = sphinx_classifier(pkg["type"], pkg["classifiers"])[1]
    if specific and not classified:
        tips.append({
            "title": f"Add the Sphinx {specific.lower()} classifier",
            "text": f"Without it, PyPI and this explorer can't tell the package is a Sphinx {specific.lower()}.",
            "snippet": f'classifiers = [\n    "Framework :: Sphinx :: {specific}",\n]',
        })
    elif not specific and not classified:
        lines = ['    "Framework :: Sphinx",']
        text = "Without it, the package doesn't show up in PyPI's Sphinx listings."
        # a tool by override (sphinx-lint) only needs the plain one; otherwise the type is
        # unknown for lack of classifiers, and most packages here are extensions or themes
        if not override_type:
            guess = "Theme" if re.search(r"theme", pkg["slug"]) else "Extension"
            lines.append(f'    "Framework :: Sphinx :: {guess}",')
            text = ("Without these, the package doesn't show up in PyPI's Sphinx listings. "
                    "The second says what kind of package it is: Extension, Theme, or Domain.")
        tips.append({
            "title": "Add the Sphinx classifier" + ("s" if len(lines) > 1 else ""),
            "text": text,
            "snippet": "classifiers = [\n" + "\n".join(lines) + "\n]",
        })

    if not plain(row.get("summary") or ""):
        # projects.yaml can stand in a summary here, but not on PyPI
        tips.append({
            "title": "Add a summary",
            "text": "PyPI shows no one-line description under the package name"
                    + ("." if pkg.get("summary") else
                       ", so this page has none either and isn't offered to search engines."),
            "snippet": 'description = "<what the package does, in one line>"',
        })

    raw_license = (row.get("license") or "").strip()
    pasted = len(raw_license) > 40 or "\n" in raw_license
    if not (row.get("license_expression") or "").strip() and (pkg["license"] is None or pasted):
        spdx = pkg["license"] if pkg["license"] and re.fullmatch(r"[\w.+-]+", pkg["license"]) else "<SPDX identifier>"
        tips.append({
            "title": "Declare the license",
            "text": ("The license field holds the full license text instead of a license name."
                     if pasted else "PyPI lists no license.")
            + " An SPDX expression (PEP 639) is the current way to declare it.",
            "snippet": f'license = "{spdx}"\nlicense-files = ["LICENSE"]',
        })

    return tips


# how many "Used by" (and "Same repository", "Same GitHub owner") links a package page shows
# before "show N more"
USED_BY_SHOWN = 3


def requirements(row):
    """Normalized names of the release's required dependencies. Extras are skipped: they're
    mostly what a package needs to build its own docs, not to run."""
    return {parsed[0] for req in row.get("requires_dist") or [] if (parsed := parse_requirement(req))}


def link_dependencies(packages, requires):
    """Depends on / used by, among listed packages only; both in rank order."""
    by_slug = {p["slug"]: p for p in packages}
    for pkg in packages:
        pkg["depends_on"] = []
        pkg["used_by"] = []
    for pkg in packages:
        for slug in sorted(requires[pkg["slug"]] & by_slug.keys() - {pkg["slug"]}):
            pkg["depends_on"].append(by_slug[slug])
            by_slug[slug]["used_by"].append(pkg)
    for pkg in packages:
        pkg["depends_on"].sort(key=rank_key)
        pkg["used_by"].sort(key=rank_key)


def link_shared_repos(packages):
    """Other packages whose source link is the same repository (monorepos, forks), in rank order."""
    by_repo = {}
    for pkg in packages:
        repo = pkg["links"].get("repo")
        if repo:
            by_repo.setdefault(repo.lower().rstrip("/"), []).append(pkg)
    for pkg in packages:
        repo = pkg["links"].get("repo")
        group = by_repo.get(repo.lower().rstrip("/"), []) if repo else []
        pkg["same_repo"] = sorted((p for p in group if p is not pkg), key=rank_key)


# shared community orgs whose packages have unrelated maintainers
SHARED_OWNER_SKIP = {"sphinx-contrib"}


def github_owner(pkg):
    """The GitHub user or org of the package's source link; None off GitHub."""
    m = re.match(r"https://github\.com/([^/]+)/", pkg["links"].get("repo", "") + "/")
    return m.group(1) if m and m.group(1).lower() not in SHARED_OWNER_SKIP else None


def link_shared_owners(packages):
    """Other packages from the same GitHub user or org, in rank order, leaving out the ones
    already listed as sharing the repository."""
    by_owner = {}
    for pkg in packages:
        if owner := github_owner(pkg):
            by_owner.setdefault(owner.lower(), []).append(pkg)
    for pkg in packages:
        owner = github_owner(pkg)
        pkg["owner"] = owner
        same = [p for p in by_owner.get(owner.lower(), []) if p is not pkg and p not in pkg["same_repo"]] \
            if owner else []
        pkg["same_owner"] = sorted(same, key=rank_key)


def compile_categories(config):
    cats = []
    for cat in config.get("categories", []):
        rules = cat.get("match", {})
        cats.append({
            **{k: v for k, v in cat.items() if k != "match"},
            "type": rules.get("type"),
            "classifiers": set(rules.get("classifiers", [])),
            "names": [re.compile(r, re.I) for r in rules.get("names", [])],
            "keywords": [re.compile(rf"\b(?:{r})\b", re.I) for r in rules.get("keywords", [])],
            "packages": {normalize(p) for p in rules.get("packages", [])},
        })
    return cats


def match_categories(pkg, categories):
    text = " ".join([pkg["summary"] or "", pkg["keywords"] or "", " ".join(pkg["topics"])])
    out = []
    for cat in categories:
        if (
            (cat["type"] and pkg["type"] == cat["type"])
            or cat["classifiers"] & set(pkg["classifiers"])
            or any(r.search(pkg["slug"]) for r in cat["names"])
            or any(r.search(text) for r in cat["keywords"])
            or pkg["slug"] in cat["packages"]
        ):
            out.append(cat["slug"])
    return out


def renamed_repo(repo, renamed_to):
    """Where the repo now redirects, if its name changed and not just its owner or case:
    then it may be a different project, whose activity and archived status the package would borrow."""
    if not (repo and renamed_to):
        return None
    name = lambda r: re.sub(r"[-_.]", "", r.split("/")[-1].lower())
    return renamed_to if name(repo) != name(renamed_to) else None


def stale_override(override, pypi_repo, pypi_repo_gone):
    """Whether a projects.yaml `repo` override is out of date now that PyPI names a repo:
    "redundant" (same repo) or "conflicts" (a different one, which the override hides).
    Overrides that stand in for a PyPI link to a deleted repo are deliberate."""
    if not (override and pypi_repo) or pypi_repo_gone:
        return None
    return "redundant" if override.lower() == pypi_repo.lower() else "conflicts"


def release_span(first, today):
    """How long since the first release, to follow "36 releases": "over 4 years", "in 3 months"."""
    if not first:
        return None
    days = (today - first).days
    if days >= 365:
        return f"over {days // 365} year{'s' if days >= 730 else ''}"
    months = max(1, days // 30)
    return f"in {months} month{'s' if months != 1 else ''}"


TIMELINE_LABEL_GAP = 4  # % of the timeline kept between version labels, so they don't overlap
TIMELINE_YEAR_EDGE = 8  # % at each end of the timeline where year labels would hit the end labels


def release_timeline(releases, first, latest, latest_version, pushed, today):
    """The package page timeline: a tick per release from the first release to today, taller and
    labelled where the major version goes up, and the last commit. `releases` is
    [[date, version], ...] from download.py; without it, just the first and latest releases.
    None without a first release."""
    if releases:
        events = [(date.fromisoformat(d), v) for d, v in releases]
    elif first:
        events = [(first, None)] + ([(latest, latest_version)] if latest and latest != first else [])
    else:
        return None
    start = events[0][0]
    span = max(1, (today - start).days)
    pos = lambda d: round(100 * min(1, max(0, (d - start).days / span)), 2)

    ticks, top, last_label = [], None, -100
    for n, (day, version) in enumerate(events):
        m = re.match(r"(\d+)", version or "")
        major_num = int(m.group(1)) if m else None
        # a major release raises the first number; calendar versions (2024.10.3) have none
        major = (n > 0 and major_num is not None and major_num < 1900 and top is not None and major_num > top)
        if major_num is not None and major_num < 1900:
            top = major_num if top is None else max(top, major_num)
        at = pos(day)
        label = f"{major_num}.0" if major and at - last_label >= TIMELINE_LABEL_GAP else None
        if label:
            last_label = at
        ticks.append({"pos": at, "major": major, "label": label})

    years = [{"pos": pos(date(y, 1, 1)), "label": str(y)} for y in range(start.year + 1, today.year + 1)
             if TIMELINE_YEAR_EDGE <= pos(date(y, 1, 1)) <= 100 - TIMELINE_YEAR_EDGE]
    data = [{"pos": t["pos"], "day": day.isoformat(), "date": f"{day:%b %-d, %Y}", "label": version or "First release",
             "major": t["major"]} for t, (day, version) in zip(ticks, events)]
    commit = pos(pushed) if pushed and pushed >= start else None
    if commit is not None:
        data.append({"pos": commit, "date": f"{pushed:%b %-d, %Y}", "label": "Last commit", "commit": True})
    return {"ticks": ticks, "years": years, "commit": commit, "start": start,
            "json": json.dumps(data, separators=(",", ":"))}


def parse_time(value):
    return datetime.fromisoformat(value.replace("Z", "+00:00")).date() if value else None


def dependency_row(dep):
    """A metadata row from pip's report, for a Sphinx dependency download.py hasn't fetched from
    BigQuery yet: no release history, but enough for its page."""
    return {"project": dep["slug"], "name": dep["name"], "version": dep["version"], "summary": dep.get("summary"),
            "classifiers": dep.get("classifiers") or [], "project_urls": dep.get("project_urls") or [],
            "home_page": dep.get("home_page"), "license": dep.get("license"), "requires_dist": dep["requires"]}


class Sources(NamedTuple):
    """What build_packages looks a package up in, besides its own metadata row."""
    github: dict  # download.py's github.json, by "owner/name"
    repos: dict  # projects.yaml repo overrides
    downloads: dict  # last 30 days, by slug
    categories: list  # compile_categories()
    bundled: set  # installed with Sphinx itself
    today: date


def sphinx_framework(classifiers):
    return any(c.startswith("Framework :: Sphinx") for c in classifiers)


def outside_dependencies(deps, metadata):
    """Sphinx's dependencies in download.py's sphinx_deps.json, by slug (Sphinx itself left out),
    and metadata rows from pip's report for the ones outside the ecosystem that metadata.json lacks."""
    info = {p["slug"]: p for p in deps["packages"] if p["slug"] != "sphinx"}
    known = {normalize(r["project"]) for r in metadata}
    # only outside ones: an ecosystem package missing from metadata.json isn't one to list from pip's data
    rows = [dependency_row(d) for slug, d in sorted(info.items())
            if slug not in known and not sphinx_framework(d.get("classifiers") or [])]
    return info, rows


def package_record(row, slug, ptype, ov, repo, gh, src):
    """A package's fields for its page, its card, and the rankings."""
    pypi_repo = github_repo(row)
    released = parse_time(row.get("upload_time"))
    pkg = {
        "slug": slug,
        "name": row.get("name") or slug,
        "version": row.get("version"),
        "summary": plain(ov.get("summary") or row.get("summary") or ""),
        "keywords": row.get("keywords") or "",
        "classifiers": row.get("classifiers") or [],
        "type": ptype,
        "type_label": TYPE_LABELS.get(ptype, ptype),
        "license": clean_license(row),
        "links": links(row, slug, repo),
        # GitHub said NOT_FOUND: deleted, or private (download.py)
        "repo_gone": gh.get("gone", False),
        # PyPI itself names no repo; projects.yaml supplied it
        "repo_override": slug in src.repos and not pypi_repo,
        # PyPI links a repo that's gone, and projects.yaml points at where it moved
        "pypi_repo_gone": bool(pypi_repo and pypi_repo != repo and src.github.get(pypi_repo, {}).get("gone")),
        "downloads": src.downloads.get(slug, 0),
        "forks": gh.get("forks"),
        "open_issues": gh.get("open_issues"),
        "github_url": f"https://github.com/{repo}" if repo else None,  # for the issue, PR and fork links
        "open_prs": gh.get("open_prs"),
        "official": official(slug, repo, ov.get("official")),
        "bundled": slug in src.bundled,
        "pushed": parse_time(gh.get("pushed_at")),
        # only for the stars vs downloads chart on /sphinx/stats; not part of the score
        "stars": gh.get("stars"),
        "topics": gh.get("topics", []),
        "repo_renamed": renamed_repo(repo, gh.get("renamed_to")),
        "override_stale": stale_override(src.repos.get(slug), pypi_repo,
                                         src.github.get(pypi_repo or "", {}).get("gone")),
        "released": released,
        "first_released": parse_time(row.get("first_upload")),
        "release_count": row.get("release_count") or 1,
    }
    pkg["release_span"] = release_span(pkg["first_released"], src.today)
    pkg["timeline"] = release_timeline(row.get("releases"), pkg["first_released"], released,
                                       pkg["version"], pkg["pushed"], src.today)
    if pkg["repo_gone"]:
        del pkg["links"]["repo"]
    active = latest_activity(pkg)
    kind = "push" if pkg["pushed"] and active == pkg["pushed"] and active != released else "release"
    pkg["score_parts"] = score_parts(pkg["downloads"], active, src.today, kind, missing_metadata(pkg, row))
    pkg["score"] = sum(p["points"] for p in pkg["score_parts"])
    pkg["categories"] = list(dict.fromkeys(match_categories(pkg, src.categories) + ov.get("categories", [])))
    # cards skip a category that just restates the type ("Themes" on a theme)
    pkg["card_categories"] = [c for c in pkg["categories"] if c != TYPE_CATEGORIES.get(ptype)]
    pkg["card_category"] = next(iter(pkg["card_categories"]), None)
    pkg["indexable"] = indexable(pkg)
    pkg["tips"] = maintainer_tips(pkg, row, ov.get("type"))
    return pkg


def assign_ranks(packages):
    """Rank within each type, best first; bundled packages aren't ranked."""
    for ptype in TYPE_LABELS:
        ranked = [p for p in packages if p["type"] == ptype and not p["bundled"]]
        for i, pkg in enumerate(ranked, 1):
            pkg["rank"], pkg["rank_of"] = i, len(ranked)


def link_related(packages):
    """Up to RELATED packages from the same first category (else the same type), in rank order."""
    by_cat = {}
    for pkg in packages:
        for c in pkg["categories"]:
            by_cat.setdefault(c, []).append(pkg)
    for pkg in packages:
        pool = by_cat.get(pkg["categories"][0], []) if pkg["categories"] else [p for p in packages if p["type"] == pkg["type"]]
        pkg["related"] = [p for p in pool if p["slug"] != pkg["slug"] and not p["bundled"]][:RELATED]


def build_packages(config, metadata, downloads, github, today, inactive=None, deps=None, dependencies=None):
    """The ranked Sphinx packages. With `inactive`, also collects the ones that are no longer
    maintained (explorer cards only); with `deps` (download.py's sphinx_deps.json) and
    `dependencies`, the packages outside the ecosystem that Sphinx installs (pages, unranked)."""
    ignore = {normalize(p) for p in config.get("ignore", [])}
    extra = {normalize(p) for p in config.get("extra", [])}
    overrides = {normalize(k): v or {} for k, v in (config.get("overrides") or {}).items()}
    repos = repo_overrides(config)
    # installed with Sphinx itself: their downloads are mostly Sphinx's, so they aren't ranked
    sphinx_row = next((r for r in metadata if normalize(r["project"]) == "sphinx"), {})
    src = Sources(github, repos, downloads, compile_categories(config), requirements(sphinx_row), today)

    dep_info, dep_rows = outside_dependencies(deps, metadata) if deps and dependencies is not None else ({}, [])

    packages = []
    requires = {}
    for row in list(metadata) + dep_rows:
        slug = normalize(row["project"])
        # Sphinx itself: ignored as a package, but with `dependencies` it gets a page of its own,
        # unranked like its dependencies (the dependency graph's root links to it)
        core = slug == "sphinx" and dependencies is not None
        if slug in ignore and not core:
            continue
        ov = overrides.get(slug, {})
        repo = package_repo(row, repos)
        gh = github.get(repo, {}) if repo else {}
        classifiers = row.get("classifiers") or []
        # a Sphinx dependency from outside the ecosystem (docutils, Jinja2): a page, but no score
        is_dep = core or (slug in dep_info and slug not in extra and slug not in overrides
                          and not sphinx_framework(classifiers))
        ptype = "core" if core else "dependency" if is_dep else package_type(classifiers, ov.get("type"), slug)
        if ptype == "other" and slug not in extra and slug not in overrides \
                and not RELEVANT_RE.search(f"{slug} {row.get('summary') or ''}"):
            continue
        pkg = package_record(row, slug, ptype, ov, repo, gh, src)
        if is_dep:
            # outside the ecosystem: no categories or listing tips, and kept out of the rankings
            pkg.update(dependency=True, categories=[], card_categories=[], card_category=None, tips=[],
                       same_repo=[], same_owner=[], related=[], depends_on=[], used_by=[])
            if core:
                # kept out of "Depends on" and "Used by": nearly every package needs Sphinx
                pkg["core"] = True
            else:
                requires[slug] = requirements(row)
            dependencies.append(pkg)
            continue
        # no longer maintained: kept out of the pages and rankings, but listed (as inactive) in
        # the explorer when `inactive` is given
        reason = ("pypi" if INACTIVE in classifiers  # the maintainer says it's done
                  else "archived" if gh.get("archived")  # the repository is read-only
                  # Sphinx still installs bundled packages, however quiet they are
                  else "dormant" if not pkg["bundled"] and dormant(latest_activity(pkg), today)
                  else None)
        if reason:
            pkg["inactive"] = reason
            if inactive is not None:
                inactive.append(pkg)
            continue
        requires[slug] = requirements(row)
        packages.append(pkg)

    packages.sort(key=rank_key)
    link_dependencies(packages + [p for p in dependencies or [] if not p.get("core")], requires)
    link_shared_repos(packages)
    link_shared_owners(packages)
    assign_ranks(packages)
    link_related(packages)
    return packages


def explorer_order(pkg):
    """The explorer's default (score) sort, as js/sphinx.js: bundled packages mixed in."""
    return (-pkg["score"], -pkg["downloads"], pkg["slug"])


def rank_key(pkg):
    """Best first; packages bundled with Sphinx go last, unranked."""
    return (pkg.get("bundled", False), -pkg["score"], -pkg["downloads"], pkg["slug"])


# --- issue/PR history -------------------------------------------------------

def open_counts(items, days):
    """How many of the [created, closed] items were open at the end of each day.
    Closed on a day means not open that day; closed=None means still open."""
    created = sorted(date.fromisoformat(c) for c, _ in items)
    closed = sorted(date.fromisoformat(c) for _, c in items if c)
    return [bisect.bisect_right(created, d) - bisect.bisect_right(closed, d) for d in days]


def history_series(history, today, step=HISTORY_STEP):
    """Open issues and PRs every `step` days, ending on today, from the first item."""
    if not history or not (history.get("issues") or history.get("prs")):
        return None
    first = min(date.fromisoformat(c) for c, _ in history["issues"] + history["prs"])
    days = []
    d = today
    while d >= first:
        days.append(d)
        d -= timedelta(days=step)
    days.reverse()
    return {
        "repo": history["repo"],
        "start": days[0].isoformat(),
        "step": step,
        "issues": open_counts(history["issues"], days),
        "prs": open_counts(history["prs"], days),
    }


# --- output ------------------------------------------------------------------

def human(n):
    if n is None:
        return "-"
    if n >= 1_000_000_000:
        return f"{n / 1_000_000_000:.1f}B".replace(".0B", "B")
    if n >= 1_000_000:
        return f"{n / 1_000_000:.1f}M".replace(".0M", "M")
    if n >= 1_000:
        return f"{n / 1_000:.1f}k".replace(".0k", "k")
    return str(n)


def text(value):
    """HTML-escape, and keep Liquid from reading {{ }} / {% %} in package text."""
    return html.escape(value or "").replace("{", "&#123;").replace("}", "&#125;")


def yaml_str(value):
    return json.dumps(value or "", ensure_ascii=False)


def jsonld(pkg, cat_names):
    data = {
        "@context": "https://schema.org",
        "@type": "SoftwareSourceCode",
        "name": pkg["name"],
        "description": pkg["summary"] or None,
        "programmingLanguage": "Python",
        "codeRepository": pkg["links"].get("repo"),
        "url": pkg["links"].get("docs") or pkg["links"]["pypi"],
        "license": pkg["license"],
        "version": pkg["version"],
        "dateModified": pkg["released"].isoformat() if pkg["released"] else None,
        "keywords": ["Sphinx", f"Sphinx {pkg['type_label']}"] + [cat_names[c] for c in pkg["categories"]],
    }
    return safe_json({k: v for k, v in data.items() if v})


def safe_json(data):
    out = json.dumps(data, indent=2, ensure_ascii=False)
    # keep </script> and Liquid tags in package text from breaking the page
    return out.replace("<", "\\u003c").replace("{{", "{\\u007b").replace("{%", "{\\u0025")


SITE_URL = "{{ site.url }}"  # Liquid fills it in: breadcrumb items need absolute URLs


def breadcrumbs(trail):
    """BreadcrumbList JSON-LD from [(name, path)], the sphinx home first; the last entry is the
    page itself, which Google lets go without a URL."""
    items = [{"@type": "ListItem", "position": i, "name": name}
             | ({"item": f"@@SITE@@{path}"} if i < len(trail) else {})
             for i, (name, path) in enumerate(trail, 1)]
    out = safe_json({"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": items})
    return out.replace("@@SITE@@", SITE_URL)


def package_breadcrumbs(pkg, cat_names):
    """Sphinx Ecosystem > the package's first category with a page > the package."""
    cat = next((c for c in pkg["categories"] if c in cat_names), None)
    trail = [("Sphinx Ecosystem", "/sphinx/")]
    if cat:
        trail.append((cat_names[cat], f"/sphinx/{cat}"))
    return breadcrumbs(trail + [(pkg["name"], f"/sphinx/{pkg['slug']}")])


def category_breadcrumbs(cat):
    return breadcrumbs([("Sphinx Ecosystem", "/sphinx/"), (cat["name"], f"/sphinx/{cat['slug']}")])


def point_levels():
    """What earns each point level of each signal, in score_parts' order: the stats chart's tooltips."""
    def tiers(table, top, between, bottom):
        # tables run best first; a level no threshold awards (activity's 2) stays empty, as no package lands on it
        levels = [""] * (table[0][1] + 1)
        levels[0] = bottom(table[-1][0])
        for i, (limit, p) in enumerate(table):
            levels[p] = between(limit, table[i - 1][0]) if i else top(limit)
        return levels

    return [
        tiers(DOWNLOAD_POINTS, lambda lo: f"{human(lo)}+ downloads in the last 30 days",
              lambda lo, hi: f"{human(lo)}+ downloads in the last 30 days",
              lambda lo: f"Under {human(lo)} downloads in the last 30 days"),
        tiers(ACTIVITY_POINTS, lambda d: "Last release or push under a year ago",
              lambda d, newer: f"Last release or push {newer // 365}+ years ago",
              lambda d: f"Last release or push {d // 365}+ years ago"),
        ["Missing the Sphinx classifier or a source link", "Sphinx classifier and source link"],
    ]


def score_distribution(packages):
    """How many scored packages land on each total score, and on each point level of each signal."""
    scored = [p for p in packages if not p["bundled"]]
    total = [0] * 11
    parts = [{"label": part["label"], "counts": [0] * (part["max"] + 1), "levels": levels}
             for part, levels in zip(scored[0]["score_parts"], point_levels())] if scored else []
    for pkg in scored:
        total[pkg["score"]] += 1
        for out, part in zip(parts, pkg["score_parts"]):
            out["counts"][part["points"]] += 1
    return {"count": len(scored), "total": total, "parts": parts}


# an OpenSSF Scorecard check's result, in the package pages' bands: (name, level text), worst first
OSSF_BANDS = (("Fail", "Scores 0"), ("Partly", "Scores 1 to 7"), ("Pass", "Scores 8 to 10"))


def ossf_band(score):
    """A check score's index in OSSF_BANDS, or None when Scorecard couldn't score it (-1)."""
    return None if score < 0 else 0 if score == 0 else 1 if score < 8 else 2


def ossf_distribution(packages):
    """OpenSSF Scorecard results across the scanned repositories, each counted once however many
    packages share it: how many land on each whole score, and how many pass, partly pass, fail or
    couldn't be scored on each check that ran on at least half of them (most passing first)."""
    repos = {}
    for pkg in packages:
        if pkg.get("scorecard"):
            repos.setdefault((pkg.get("github_url") or pkg["slug"]).lower(), pkg["scorecard"])
    total = [0] * 11
    checks = {}
    for sc in repos.values():
        total[int(sc["score"])] += 1
        for c in sc.get("checks", ()):
            counts = checks.setdefault(c["name"], [0] * (len(OSSF_BANDS) + 1))
            band = ossf_band(c["score"])
            counts[len(OSSF_BANDS) if band is None else band] += 1
    # Scorecard's weekly scan runs some checks (CI-Tests, Vulnerabilities, ...) on only a few repositories;
    # left out, as a handful of results would read as the whole ecosystem's
    rows = [{"name": name, "label": name.replace("-", " "), "counts": counts[:-1], "unscored": counts[-1]}
            for name, counts in checks.items() if 2 * sum(counts) >= len(repos)]
    rows.sort(key=lambda r: (-r["counts"][-1], r["label"]))
    return {"count": len(repos), "total": total, "checks": rows,
            "bands": [{"name": n, "level": lvl} for n, lvl in OSSF_BANDS]}


def repo_follower(pkg):
    """Whether another unbundled package in the same repository has more downloads."""
    rank = lambda p: (-p["downloads"], p["slug"])
    return any(rank(o) < rank(pkg) for o in pkg["same_repo"] if not o["bundled"])


def check_scores(scorecard, names):
    """A Scorecard result's score on each named check, in order; None where it didn't run."""
    by_name = {c["name"]: c["score"] for c in scorecard.get("checks", ())}
    return [by_name.get(name) for name in names]


def explorer_json(packages, categories, generated, history=None, inactive=()):
    ossf = ossf_distribution(packages)
    check_names = [c["name"] for c in ossf["checks"]]
    return {
        "generated": generated,
        **({"history": history} if history else {}),
        "scores": score_distribution(packages),
        **({"ossf": ossf} if ossf["count"] else {}),
        "categories": [{"slug": c["slug"], "name": c["name"]} for c in categories],
        "packages": [
            {
                "n": p["name"], "s": p["slug"], "t": p["type"], "d": p["summary"],
                "c": p["categories"], "dl": p["downloads"], "st": p["stars"],
                "r": p["released"].isoformat() if p["released"] else None,
                # latest release or push: the stars/downloads chart's recency filter
                "act": active.isoformat() if (active := latest_activity(p)) else None,
                "sc": p["score"], "o": p["official"],
                # OpenSSF Scorecard score, for repositories it has scanned
                **({"os": p["scorecard"]["score"]} if p.get("scorecard") else {}),
                # its score on each check in ossf.checks, in order: the explorer's #check= filter,
                # linked from the stats page's checks chart
                **({"oc": check_scores(p["scorecard"], check_names)} if p.get("scorecard") and check_names else {}),
                # no working source link: hidden in the explorer unless "Show no source link" is on
                **({"ns": True} if "repo" not in p["links"] else {}),
                # installed with Sphinx: no score on its card, and left off the stars/downloads chart
                **({"b": True} if p["bundled"] else {}),
                # shares its repository (and so its stars) with a more downloaded package:
                # left off the stars/downloads chart, which shows each repository once
                **({"sr": True} if repo_follower(p) else {}),
                "f": p["first_released"].year if p["first_released"] else None,
            }
            for p in packages
        ],
        # no page or ranking: cards in the explorer behind its "Show inactive" filter, linking to PyPI.
        # A separate list so the stats charts, which read "packages", leave them out
        "inactive": [
            {
                "n": p["name"], "s": p["slug"], "t": p["type"], "d": p["summary"],
                "c": p["categories"], "dl": p["downloads"], "sc": p["score"],
                "r": p["released"].isoformat() if p["released"] else None,
                "x": INACTIVE_REASONS[p["inactive"]],
            }
            for p in sorted(inactive, key=lambda p: (-p["downloads"], p["slug"]))
        ],
    }


def release_years(packages):
    """Every year from the oldest latest-release to the newest, for the explorer's slider."""
    years = [p["released"].year for p in packages if p["released"]]
    return list(range(min(years), max(years) + 1)) if years else []


# --- Sphinx's dependency graph ----------------------------------------------------

DEP_NODE = (260, 66)  # node box width, height
DEP_GAP = (18, 8)  # between columns, between nodes in a column


def platform_label(marker):
    """A short label for the platform an environment marker limits a requirement to."""
    for pattern, label in ((r"win32|windows|\bnt\b", "Windows only"), (r"darwin", "macOS only"),
                           (r"linux|posix", "Linux only")):
        if re.search(pattern, marker, re.I):
            return label
    # skipped for the Python version, not the platform
    if m := re.search(r"python_(?:full_)?version\s*([<>=!]=?)\s*['\"]([\d.]+)", marker):
        return f"Python {m[1]}{m[2]} only"
    return "Some installs only"


def dependency_graph(deps, pages, ecosystem, ossf=None, downloads=None):
    """Layout for /sphinx/dependencies from download.py's sphinx_deps.json: a column per depth
    (the longest path from Sphinx, so every edge points right), Sphinx's own dependencies
    listed ecosystem first, and deeper ones placed beside the packages that need them.
    `pages` are slugs with a package page here; `ecosystem` all known Sphinx packages; `ossf` each
    slug's OpenSSF Scorecard score, for the ones whose repository was scanned; `downloads` each
    slug's PyPI downloads over the last 30 days."""
    ossf, downloads = ossf or {}, downloads or {}
    by_slug = {p["slug"]: {**p, "requires": list(p["requires"])} for p in deps["packages"]}
    if "sphinx" not in by_slug:
        return None
    # requirements pip skipped on this platform (colorama, on Windows) are drawn too, marked
    # with the platform they're for; they aren't in the counts
    platform_only = {}
    for p in deps["packages"]:
        for dep in p["skipped"]:
            if dep not in by_slug:
                by_slug[dep] = {"name": dep, "slug": dep, "version": None, "requires": []}
                platform_only[dep] = platform_label(p.get("markers", {}).get(dep, ""))
            by_slug[p["slug"]]["requires"].append(dep)
    parents = {slug: [] for slug in by_slug}
    for p in by_slug.values():
        for child in p["requires"]:
            parents[child].append(p["slug"])

    depth = {}

    def longest(slug, seen=()):
        if slug not in depth:
            # a cycle back up the path can't push a package further right
            depth[slug] = 1 + max((longest(p, seen + (slug,)) for p in parents[slug] if p not in seen),
                                  default=-1) if slug != "sphinx" else 0
        return depth[slug]

    reachable, stack = set(), ["sphinx"]
    while stack:
        slug = stack.pop()
        if slug not in reachable:
            reachable.add(slug)
            stack.extend(by_slug[slug]["requires"])
    for slug in reachable:
        longest(slug)

    (w, h), (gx, gy) = DEP_NODE, DEP_GAP
    # Sphinx is drawn as part of its own ecosystem
    kind = lambda slug: "ecosystem" if slug in ecosystem or slug == "sphinx" else "outside"
    columns = [sorted((s for s in reachable if depth[s] == d), key=lambda s: (kind(s) != "ecosystem", s))
               for d in range(max(depth[s] for s in reachable) + 1)]
    y = {}
    for d, column in enumerate(columns[1:], 1):
        if d == 1:
            for i, slug in enumerate(column):
                y[slug] = i * (h + gy)
            continue
        # beside the packages that need it, without overlapping
        want = {s: sum(y[p] for p in parents[s] if p in y) / max(1, sum(p in y for p in parents[s])) for s in column}
        column.sort(key=lambda s: (want[s], s))
        top = None
        for slug in column:
            y[slug] = max(want[slug], top + h + gy) if top is not None else want[slug]
            top = y[slug]
    height = max(y.values(), default=0) + h
    y["sphinx"] = (height - h) / 2  # the root, centered on its column

    nodes = []
    for slug in reachable:
        p = by_slug[slug]
        nodes.append({"slug": slug, "name": p["name"], "version": p["version"], "kind": kind(slug),
                      "platform": platform_only.get(slug),
                      "x": depth[slug] * (w + gx), "y": round(y[slug], 1),
                      "href": f"/sphinx/{slug}" if slug in pages else f"https://pypi.org/project/{p['name']}/",
                      "requires": [c for c in p["requires"] if c in reachable], "ossf": ossf.get(slug),
                      "downloads": downloads.get(slug)})
    nodes.sort(key=lambda n: (n["x"], n["y"]))
    at = {n["slug"]: n for n in nodes}
    edges = []
    for n in nodes:
        for child in n["requires"]:
            c = at[child]
            x1, y1, x2, y2 = n["x"] + w, n["y"] + h / 2, c["x"], c["y"] + h / 2
            mid = (x1 + x2) / 2
            edges.append({"from": n["slug"], "to": child, "platform": child in platform_only,
                          "d": f"M{x1:.1f},{y1:.1f} C{mid:.1f},{y1:.1f} {mid:.1f},{y2:.1f} {x2:.1f},{y2:.1f}"})
    return {"nodes": nodes, "edges": edges, "width": len(columns) * (w + gx) - gx, "height": height,
            "node": DEP_NODE, "platforms": sorted(set(platform_only.values())), "root": at["sphinx"], "python": deps.get("python"),
            "platform": deps.get("platform"),
            # what Sphinx brings in, so Sphinx itself isn't counted
            "counts": {k: sum(n["kind"] == k and n["slug"] != "sphinx" and not n["platform"] for n in nodes)
                       for k in ("ecosystem", "outside")},
            "ossf": any(n["ossf"] is not None for n in nodes)}


WEEKLY_SIZE = (600, 120)  # weekly download charts' viewBox; CSS sets their height
TREND_TOP = 5  # packages compared on each category page


def line_path(values, top, size=WEEKLY_SIZE):
    """An SVG path through `values` spread across the width, with `top` 4 units below the top
    edge (js/sphinx-weekly.js places its hover dots the same way)."""
    width, height = size
    points = [(i * width / (len(values) - 1), height - v / top * (height - 4)) for i, v in enumerate(values)]
    return "M" + " L".join(f"{x:.1f},{y:.1f}" for x, y in points)


def weekly_chart(counts, start):
    """A package's weekly downloads over the last year of full weeks, oldest first, for its
    chart. None without enough data to draw."""
    if not counts or len(counts) < 2 or not max(counts):
        return None
    peak = max(counts)
    peak_week = start + timedelta(weeks=counts.index(peak))
    return {
        "peak": peak,
        "start": start,
        "end": start + timedelta(weeks=len(counts) - 1),
        "counts": counts,
        "label": f"Weekly downloads since {start.strftime('%b %Y')}, peaking at {human(peak)} "
                 f"the week of {peak_week.strftime('%b %-d, %Y')}.",
    }


def category_trend(packages):
    """Weekly downloads of a category's most downloaded packages. None if fewer than two have data."""
    top = sorted((p for p in packages if not p["bundled"] and p.get("weekly")),
                 key=lambda p: (-p["downloads"], p["slug"]))[:TREND_TOP]
    if len(top) < 2:
        return None
    return trend_chart(top, f"Weekly downloads of the {len(top)} most downloaded packages: "
                       + ", ".join(p["name"] for p in top) + ".")


def package_trend(pkg):
    """A package's weekly downloads, with its most downloaded dependents in the ecosystem (each
    install of one also installs it) on the same scale. None without data."""
    if not pkg.get("weekly"):
        return None
    # installed with Sphinx (bundled, or a dependency like docutils): its downloads are mostly
    # Sphinx's, and the packages that also depend on it are a small part of them; just its own line
    if pkg.get("dependency") or pkg.get("bundled"):
        return trend_chart([pkg], pkg["weekly"]["label"])
    users = sorted((p for p in pkg["used_by"] if p.get("weekly")),
                   key=lambda p: (-p["downloads"], p["slug"]))[:TREND_TOP - 1]
    label = pkg["weekly"]["label"]
    if not users:
        return trend_chart([pkg], label)
    label += " Also shows weekly downloads of packages that use it: " + ", ".join(p["name"] for p in users) + "."
    # the dependents keep their own line colors but share one gray legend entry; the tooltip
    # names each line
    deps = list(range(1, len(users) + 1))
    legend = [{"name": pkg["name"], "color": 1, "series": [0]},
              # off at first: the chart opens on the package alone, filled, as without dependents
              {"name": "Top dependents" if len(pkg["used_by"]) > len(users) else "Dependents",
               "color": "dep", "series": deps, "hidden": True}]
    return trend_chart([pkg] + users, label, legend=legend)


def trend_chart(top, label, colors=None, legend=None):
    """Paths and data for trend.html.j2: the packages' weekly downloads on one scale. `colors`
    picks each line's sphinx-trend-* class (default 1, 2, ...); `legend` groups lines under one
    toggle as [{"name", "color", "series": [index, ...], "hidden"?}] (default one per line, all
    shown); hidden lines start off, and the scale fits the rest. With one line showing, it's filled."""
    counts = [p["weekly"]["counts"] for p in top]
    hidden = {n for entry in (legend or []) if entry.get("hidden") for n in entry["series"]}
    peak = max(max(series) for n, series in enumerate(counts) if n not in hidden)
    colors = colors or list(range(1, len(top) + 1))
    series = [{"slug": p["slug"], "name": p["name"], "counts": c, "path": line_path(c, peak), "color": color}
              for p, c, color in zip(top, counts, colors)]
    legend = legend or [{"name": s["name"], "color": s["color"], "series": [n]} for n, s in enumerate(series)]
    for n, s in enumerate(series):
        s["hidden"] = n in hidden
    data = {"start": top[0]["weekly"]["start"].isoformat(), "peak": peak,
            "series": [{"name": s["name"], "counts": s["counts"], "color": s["color"]} for s in series]}
    return {"series": series, "legend": legend, "start": top[0]["weekly"]["start"], "peak": peak,
            "end": top[0]["weekly"]["end"], "json": json.dumps(data, separators=(",", ":")),
            "label": label}


def attach_weekly(packages, weekly):
    """Each package's weekly downloads chart, from download.py's downloads_weekly.json."""
    start = date.fromisoformat(weekly["start"]) if weekly and weekly.get("start") else None
    for pkg in packages:
        pkg["weekly"] = weekly_chart(weekly["counts"].get(pkg["slug"]), start) if start else None


def growth_summary(packages):
    """Years and busiest year for the new-packages chart's text alternative."""
    years = Counter(p["first_released"].year for p in packages if p["first_released"])
    if not years:
        return None
    peak = max(years, key=lambda y: (years[y], y))
    return {"first": min(years), "last": max(years), "peak": peak, "peak_count": years[peak]}


def new_packages(packages, today, days=NEW_DAYS):
    """Ranked packages first released in the last `days`, most downloaded first. Scores don't order these
    well: every one gets full activity points."""
    new = [p for p in packages if not p["bundled"]
           and p["first_released"] and (today - p["first_released"]).days < days]
    return sorted(new, key=lambda p: (-p["downloads"], p["slug"]))


def growing_packages(packages, today):
    """Packages whose average monthly downloads over the last GROWTH_RECENT weeks grew the most
    against the GROWTH_PRIOR weeks before, as copies with "growth" (percent), "before", and "after"
    (downloads a month). Small and new packages are left out: a mirror spike or a first release
    would top the list."""
    month = 52 / 12  # weeks
    rows = []
    for p in packages:
        counts = (p.get("weekly") or {}).get("counts") or []
        if p["bundled"] or len(counts) < GROWTH_RECENT + GROWTH_PRIOR \
                or not p["first_released"] or (today - p["first_released"]).days < GROWTH_MIN_AGE:
            continue
        after = sum(counts[-GROWTH_RECENT:]) / GROWTH_RECENT * month
        before = sum(counts[-GROWTH_RECENT - GROWTH_PRIOR:-GROWTH_RECENT]) / GROWTH_PRIOR * month
        if after >= GROWTH_FLOOR and before and after > before:
            rows.append({**p, "growth": round(100 * (after / before - 1)),
                         "before": round(before), "after": round(after)})
    return sorted(rows, key=lambda p: (-p["growth"], p["slug"]))


# pages build.py writes to source/sphinx/ besides the category pages; package slugs can't take these
PAGES = {"index", "packages", "stats", "about", "dependencies"}


def check_collisions(packages, categories):
    clash = {p["slug"] for p in packages} & ({c["slug"] for c in categories} | PAGES)
    if clash:
        raise SystemExit(f"package slugs collide with category or site pages: {sorted(clash)}")


def clear_generated(directory):
    """Remove previously generated files so dropped packages don't linger."""
    if not directory.exists():
        return
    for path in directory.glob("*.md"):
        if "THIS FILE IS AUTO-GENERATED" in path.read_text().split("\n", 2)[1]:
            path.unlink()


def nice_date(value):
    """2026-12-03 -> Dec 3, 2026."""
    return date.fromisoformat(str(value)[:10]).strftime("%b %-d, %Y")


def category_groups(config, categories, by_cat):
    """The /sphinx category directory: projects.yaml's category_groups in order, each with its
    categories, biggest first; a category without a known group goes in a last "More" group."""
    groups = [{**g, "categories": []} for g in config.get("category_groups", [])]
    by_slug = {g["slug"]: g for g in groups}
    more = {"slug": "more", "name": "More", "categories": []}
    for cat in categories:
        by_slug.get(cat.get("group"), more)["categories"].append(cat)
    for g in groups + [more]:
        g["categories"].sort(key=lambda c: (-len(by_cat[c["slug"]]), c["slug"]))
    return [g for g in groups + [more] if g["categories"]]


def template_env():
    env = Environment(loader=FileSystemLoader(TOOL_DIR / "templates"), keep_trailing_newline=True,
                      trim_blocks=True, lstrip_blocks=True)
    env.filters.update(human=human, text=text, yaml_str=yaml_str, jsonld=jsonld, package_breadcrumbs=package_breadcrumbs,
                       category_breadcrumbs=category_breadcrumbs, nice_date=nice_date)
    return env


def site_graph(deps, packages, dependencies, inactive):
    """dependency_graph() for /sphinx/dependencies and the about page, from the built packages."""
    if not deps:
        return None
    paged = packages + list(dependencies)
    slugs = lambda pkgs: {p["slug"] for p in pkgs}
    return dependency_graph(deps, slugs(paged), slugs(packages) | slugs(inactive),
                            {p["slug"]: p["scorecard"]["score"] for p in paged if p.get("scorecard")},
                            # 0 means no count was fetched: nothing Sphinx installs goes undownloaded
                            {p["slug"]: p["downloads"] for p in paged if p["downloads"]})


def score_legend(today):
    """The package pages' number lines, without a package on them, to show how the points are earned."""
    parts = score_parts(0, None, today)
    for part in parts:
        if part.get("scale"):
            part["scale"]["marker"] = None
    return parts


def index_context(packages, categories, by_cat, config, today):
    """index.md.j2's leaderboards and category directory."""
    ranked = [p for p in packages if not p["bundled"]]
    return {
        "top_extensions": [p for p in ranked if p["type"] == "extension"][:INDEX_TOP],
        "top_themes": [p for p in ranked if p["type"] == "theme"][:INDEX_TOP],
        "categories": categories,
        "new_packages": new_packages(packages, today)[:INDEX_TOP],
        "growing": growing_packages(packages, today)[:INDEX_TOP],
        "growth_rules": {"recent": GROWTH_RECENT, "prior": GROWTH_PRIOR, "floor": GROWTH_FLOOR,
                         "months": round(GROWTH_MIN_AGE / 30.4)},
        "cat_counts": {k: len(v) for k, v in by_cat.items()},
        "total": len(packages),
        "cat_top": {k: [p for p in v if not p["bundled"]][:CATEGORY_TOP] for k, v in by_cat.items()},
        "cat_groups": category_groups(config, categories, by_cat),
    }


def render(packages, config, out_root, generated, history=None, inactive=(), deps=None, dependencies=(),
           scorecard_loaded=False):
    check_collisions(packages, config.get("categories", []))
    today = date.fromisoformat(generated)
    by_cat = {c["slug"]: [p for p in packages if c["slug"] in p["categories"]] for c in config.get("categories", [])}
    # an empty category page is thin content; leave it out until something lands in it
    categories = [c for c in config.get("categories", []) if by_cat[c["slug"]]]

    env = template_env()
    common = {"generated": generated, "cat_names": {c["slug"]: c["name"] for c in categories},
              "dormant_years": DORMANT_YEARS, "scorecard_loaded": scorecard_loaded,
              "type_counts": {t: sum(1 for p in packages if p["type"] == t) for t in TYPE_LABELS}}

    pkg_dir = out_root / "_sphinx"
    page_dir = out_root / "sphinx"
    json_path = out_root / "assets" / "json" / "sphinx.json"
    for d in (pkg_dir, page_dir, json_path.parent):
        d.mkdir(parents=True, exist_ok=True)
    clear_generated(pkg_dir)
    clear_generated(page_dir)

    def write(path, template, **context):
        text = env.get_template(template).render(**context, **common)
        path.write_text(text)
        return text

    for pkg in packages + list(dependencies):
        write(pkg_dir / f"{pkg['slug']}.md", "package.md.j2", pkg=pkg, used_by_shown=USED_BY_SHOWN,
              weekly_size=WEEKLY_SIZE, trend_dependents=TREND_TOP - 1, trend=package_trend(pkg))
    for cat in categories:
        members = by_cat[cat["slug"]]
        write(page_dir / f"{cat['slug']}.md", "category.md.j2", cat=cat, packages=members,
              trend=category_trend(members), weekly_size=WEEKLY_SIZE, shown=CATEGORY_SHOWN)

    stats = write(page_dir / "stats.md", "stats.md.j2", history=history, growth=growth_summary(packages),
                  scores=score_distribution(packages), ossf=ossf_distribution(packages),
                  starred=sum(1 for p in packages if p["stars"] is not None and not p["bundled"] and not repo_follower(p)))
    graph = site_graph(deps, packages, dependencies, inactive)
    write(page_dir / "index.md", "index.md.j2", **index_context(packages, categories, by_cat, config, today),
          # the Explore band's numbers: what Sphinx installs, and how many charts the stats page draws
          dep_count=len(graph["nodes"]) - 1 if graph else None, chart_count=stats.count("<figure"))
    # the explorer's default list, before its script loads: no inactive packages (they're kept
    # apart already), and none without a source link
    listed = sorted((p for p in packages if "repo" in p["links"]), key=explorer_order)
    write(page_dir / "packages.md", "explorer.md.j2", top=listed[:EXPLORER_TOP], categories=categories,
          total=len(listed), release_years=release_years(packages + list(inactive)), inactive_count=len(inactive))
    write(page_dir / "about.md", "about.md.j2", graph=graph, score_legend=score_legend(today))
    if graph:
        write(page_dir / "dependencies.md", "dependencies.md.j2", graph=graph)

    with open(json_path, "w") as f:
        json.dump(explorer_json(packages, categories, generated, history, inactive), f, separators=(",", ":"), ensure_ascii=False)
        f.write("\n")


def read_raw(raw_dir, name, default=None):
    """A download.py output file, or `default` when it wasn't fetched."""
    path = raw_dir / name
    return json.loads(path.read_text()) if path.exists() else default


def load_raw(raw_dir):
    metadata = read_raw(raw_dir, "metadata.json")
    if metadata is None:
        raise SystemExit(f"{raw_dir}/metadata.json missing; run download.py first")
    fetched = read_raw(raw_dir, "fetched.json", {}).get("fetched_at")
    return metadata, read_raw(raw_dir, "downloads.json", {}), read_raw(raw_dir, "github.json", {}), fetched


def attach_scorecard(packages, scorecard):
    """Each package's OpenSSF Scorecard result from download.py, by its GitHub repository
    ("owner/name"): the overall score, and each check's score (-1, shown as "?", means it
    couldn't be scored). Repos Scorecard hasn't scanned are kept as {"missing": true}."""
    for pkg in packages:
        url = pkg.get("github_url") or ""
        result = scorecard.get(url.removeprefix("https://github.com/").lower()) if url else None
        if result and result.get("missing"):
            result = None
        pkg["scorecard"] = result and {
            "score": result["score"], "date": date.fromisoformat(result["date"][:10]),
            "url": f"https://scorecard.dev/viewer/?uri={url.removeprefix('https://')}",
            "checks": sorted(result["checks"], key=lambda c: c["name"]),
            # the card's summary line; Scorecard has no bands of its own, so these are ours
            "counts": {"pass": sum(c["score"] >= 8 for c in result["checks"]),
                       "partly": sum(1 <= c["score"] < 8 for c in result["checks"]),
                       "fail": sum(c["score"] == 0 for c in result["checks"]),
                       "unscored": sum(c["score"] < 0 for c in result["checks"])},
        }


def load_history(raw_dir):
    """download.py's issue/PR history; its items are keyed by number (older files: plain lists)."""
    history = read_raw(raw_dir, "history.json")
    if history is None:
        return None
    for key in ("issues", "prs"):
        if isinstance(history.get(key), dict):
            history[key] = list(history[key].values())
    return history


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--raw", type=Path, default=RAW_DIR, help="raw data directory")
    parser.add_argument("--out", type=Path, default=SOURCE, help="Jekyll source directory")
    args = parser.parse_args()

    config = yaml.safe_load(PROJECTS_FILE.read_text())
    metadata, downloads, github, fetched = load_raw(args.raw)
    generated = (fetched or date.today().isoformat())[:10]
    today = date.fromisoformat(generated)
    inactive, dependencies = [], []
    deps = read_raw(args.raw, "sphinx_deps.json")
    packages = build_packages(config, metadata, downloads, github, today, inactive, deps, dependencies)
    attach_weekly(packages + dependencies, read_raw(args.raw, "downloads_weekly.json"))
    # None when download.py fetched none: then the pages say nothing about Scorecard rather than "not scanned"
    scorecard = read_raw(args.raw, "scorecard.json")
    attach_scorecard(packages + dependencies, scorecard or {})
    render(packages, config, args.out, generated, history_series(load_history(args.raw), today), inactive,
           deps, dependencies, scorecard_loaded=scorecard is not None)
    print(f"{len(packages)} packages, {sum(p['indexable'] for p in packages)} indexable, "
          f"{len(inactive)} inactive (explorer only), "
          f"{sum(not p.get('core') for p in dependencies)} Sphinx dependencies, Sphinx itself: "
          f"{'yes' if any(p.get('core') for p in dependencies) else 'no'}")
    # GitHub Actions shows these as warnings on the run; review, then ignore or override in projects.yaml
    for pkg in packages:
        if pkg["repo_renamed"]:
            print(f"::warning title=Renamed repo::{pkg['slug']}: {pkg['links'].get('repo', '')} "
                  f"now redirects to {pkg['repo_renamed']}")
        if pkg["override_stale"] == "redundant":
            print(f"::warning title=Redundant repo override::{pkg['slug']}: PyPI now links the same repo; "
                  "remove its repo override from projects.yaml")
        elif pkg["override_stale"] == "conflicts":
            print(f"::warning title=Conflicting repo override::{pkg['slug']}: PyPI links a different repo "
                  "than its projects.yaml override; check which is right")


if __name__ == "__main__":
    main()
