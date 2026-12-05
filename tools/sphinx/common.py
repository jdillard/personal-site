"""Shared helpers for download.py and build.py."""
import re
from pathlib import Path

TOOL_DIR = Path(__file__).parent
RAW_DIR = TOOL_DIR / "raw"
PROJECTS_FILE = TOOL_DIR / "projects.yaml"

GITHUB_RE = re.compile(r"https?://(?:www\.)?github\.com/([\w.-]+)/([\w.-]+)", re.I)


def normalize(name):
    """PEP 503 name: lowercase, runs of -_. become -."""
    return re.sub(r"[-_.]+", "-", name).lower()


REQUIREMENT_NAME = re.compile(r"\s*([A-Za-z0-9][A-Za-z0-9._-]*)")


def parse_requirement(req):
    """A requires_dist entry as (normalized name, environment marker), or None for an optional
    (extra) requirement or one without a readable name."""
    spec, _, marker = req.partition(";")
    m = REQUIREMENT_NAME.match(spec)
    if not m or re.search(r"\bextra\s*==", marker):
        return None
    return normalize(m.group(1)), marker.strip()


def urls_missing(row):
    """BigQuery sometimes keeps only the labels of project_urls ("Documentation" with no
    URL) for releases uploaded Mar 2024-Jan 2025; PyPI still has the URLs."""
    return any("," not in entry for entry in row.get("project_urls") or [])


def parse_project_urls(row):
    """PyPI project_urls ("Label, https://...") as {label: url}, plus home_page."""
    urls = {}
    for entry in row.get("project_urls") or []:
        label, _, url = entry.partition(",")
        url = url.strip()
        if url.startswith("http"):
            urls.setdefault(label.strip(), url)
    home = (row.get("home_page") or "").strip()
    if home.startswith("http"):
        urls.setdefault("Homepage", home)
    return urls


def github_repo(row):
    """The package's GitHub "owner/name", lowercased, or None."""
    urls = parse_project_urls(row)
    # prefer labels that point at the code over docs/homepage links
    ordered = sorted(urls.items(), key=lambda kv: not re.search(r"source|code|repo|github", kv[0], re.I))
    for _, url in ordered:
        m = GITHUB_RE.match(url)
        if m:
            owner, name = m.group(1), re.sub(r"\.git$", "", m.group(2))
            if owner.lower() in ("sponsors", "orgs"):
                continue
            return f"{owner}/{name}".lower()
    return None


def repo_overrides(config):
    """{package: "owner/name"} from projects.yaml overrides that set `repo`."""
    return {normalize(name): ov["repo"].lower()
            for name, ov in (config.get("overrides") or {}).items() if ov and ov.get("repo")}


def package_repo(row, overrides):
    """The GitHub "owner/name" for a package: projects.yaml's `repo`, else its PyPI metadata."""
    return overrides.get(normalize(row["project"])) or github_repo(row)
