import json
import sys
from datetime import date, timedelta
from pathlib import Path

import pytest
import yaml

sys.path.insert(0, str(Path(__file__).parent.parent))
import build  # noqa: E402
from common import github_repo, normalize  # noqa: E402

FIXTURES = Path(__file__).parent / "fixtures"
TODAY = date(2025, 11, 24)


@pytest.fixture(scope="module")
def config():
    return yaml.safe_load(build.PROJECTS_FILE.read_text())


@pytest.fixture(scope="module")
def packages(config):
    metadata, downloads, github, _ = build.load_raw(FIXTURES)
    return {p["slug"]: p for p in build.build_packages(config, metadata, downloads, github, TODAY)}


def test_normalize():
    assert normalize("Sphinx_RTD.Theme") == "sphinx-rtd-theme"


@pytest.mark.parametrize("row, expected", [
    ({"project_urls": ["Source, https://github.com/Owner/Repo.git"]}, "owner/repo"),
    ({"project_urls": ["Docs, https://x.readthedocs.io"], "home_page": "https://github.com/a/b"}, "a/b"),
    ({"project_urls": ["Funding, https://github.com/sponsors/a", "Code, https://github.com/a/b"]}, "a/b"),
    ({"project_urls": ["Docs, https://x.readthedocs.io"]}, None),
])
def test_github_repo(row, expected):
    assert github_repo(row) == expected


@pytest.mark.parametrize("classifiers, override, slug, expected", [
    (["Framework :: Sphinx :: Theme"], None, "", "theme"),
    (["Framework :: Sphinx :: Extension"], None, "", "extension"),
    (["Framework :: Sphinx :: Domain", "Framework :: Sphinx :: Extension"], None, "", "domain"),
    (["Framework :: Sphinx :: Extension"], None, "sphinxcontrib-dartdomain", "domain"),
    (["Framework :: Sphinx :: Extension"], None, "domain-hijacking", "extension"),
    (["Framework :: Sphinx"], None, "", "other"),
    (["Framework :: Sphinx :: Extension"], "theme", "", "theme"),
])
def test_package_type(classifiers, override, slug, expected):
    assert build.package_type(classifiers, override, slug) == expected


@pytest.mark.parametrize("text, expected", [
    ("An extended [CommonMark](https://spec.commonmark.org/) compliant parser,",
     "An extended CommonMark compliant parser,"),
    ("Docs with `Sphinx <https://sphinx-doc.org>`_ themes", "Docs with Sphinx themes"),
    ("An extension to Sphinx :code:`autodoc` for types", "An extension to Sphinx autodoc for types"),
    ("Allows the `feature-flag` and ``other`` directives", "Allows the feature-flag and other directives"),
    ("**DEPRECATED** A Sphinx extension", "DEPRECATED A Sphinx extension"),
    ("  plain   text  ", "plain text"),
])
def test_plain(text, expected):
    assert build.plain(text) == expected


@pytest.mark.parametrize("n, expected", [
    (None, "-"), (999, "999"), (658394, "658.4k"), (2_000_000, "2M"),
    (1_745_700_000, "1.7B"), (2_041_700_000, "2B"),
])
def test_human(n, expected):
    assert build.human(n) == expected


@pytest.mark.parametrize("slug, repo, override, expected", [
    ("sphinx-intl", "sphinx-doc/sphinx-intl", None, True),
    ("sphinxcontrib-jsmath", "sphinx-doc/sphinxcontrib-jsmath", None, True),
    ("gxsphinx", "sphinx-doc/sphinx", None, False),  # links to the org, isn't in it
    ("furo", "pradyunsg/furo", None, False),
    ("furo", None, None, False),
    ("some-pkg", "someone/some-pkg", True, True),
])
def test_official(slug, repo, override, expected):
    assert build.official(slug, repo, override) == expected


def test_score_bounds():
    assert build.score(0, None, TODAY, ["source link"]) == 0
    assert build.score(10**6, TODAY, TODAY) == 10
    assert build.score(10**6, TODAY, TODAY, ["source link"]) == 9


def test_license_expression_wins():
    assert build.clean_license({"license_expression": "MIT OR Apache-2.0", "license": "BSD"}) == "MIT OR Apache-2.0"


def test_license_falls_back_to_classifier(packages):
    assert packages["sphinxcontrib-mermaid"]["license"] == "BSD"
    assert packages["myst-parser"]["license"] == "MIT"
    assert packages["sphinx-old-thing"]["license"] is None


def test_ignore_and_overrides(packages):
    assert "sphinx" not in packages
    assert packages["sphinx-autobuild"]["type"] == "other"
    assert packages["furo"]["links"]["pypi"] == "https://pypi.org/project/furo/"


def test_categories(packages):
    assert packages["furo"]["categories"][0] == "themes"
    assert "markdown" in packages["myst-parser"]["categories"]
    assert "diagrams" in packages["sphinxcontrib-mermaid"]["categories"]
    assert "authoring" in packages["sphinx-autobuild"]["categories"]


def test_card_category_skips_type_category(packages):
    assert packages["furo"]["card_category"] is None
    assert packages["myst-parser"]["card_category"] == "markdown"


def test_indexable(packages):
    assert packages["furo"]["indexable"]
    # no summary, 20 downloads
    assert not packages["sphinx-old-thing"]["indexable"]


def test_indexable_threshold():
    pkg = {"summary": "An extension.", "downloads": build.INDEXABLE_MIN_DOWNLOADS}
    assert build.indexable(pkg)
    assert not build.indexable({**pkg, "downloads": build.INDEXABLE_MIN_DOWNLOADS - 1})
    assert not build.indexable({**pkg, "summary": ""})


def test_related_excludes_self(packages):
    for pkg in packages.values():
        assert pkg["slug"] not in {p["slug"] for p in pkg["related"]}


def test_release_years_are_continuous():
    pkgs = [{"released": date(2012, 5, 1)}, {"released": date(2015, 1, 1)}, {"released": None}]
    assert build.release_years(pkgs) == [2012, 2013, 2014, 2015]
    assert build.release_years([]) == []


def test_packages_slug_is_reserved(config, packages):
    clash = {**packages["furo"], "slug": "packages"}
    with pytest.raises(SystemExit):
        build.check_collisions([clash], config.get("categories", []))


def test_collision_check(config):
    with pytest.raises(SystemExit):
        build.check_collisions([{"slug": "themes"}], config["categories"])


def test_render(tmp_path, config, packages):
    (tmp_path / "_sphinx").mkdir()
    stale = tmp_path / "_sphinx" / "gone.md"
    stale.write_text("---\n### THIS FILE IS AUTO-GENERATED - DO NOT EDIT ###\n---\n")
    kept = tmp_path / "_sphinx" / "hand-written.md"
    kept.write_text("---\ntitle: mine\n---\n")

    pkgs = sorted(packages.values(), key=build.rank_key)
    history = build.history_series(build.load_history(FIXTURES), TODAY)
    build.render(pkgs, config, tmp_path, "2025-11-24", history)

    assert not stale.exists() and kept.exists()
    page = (tmp_path / "_sphinx" / "sphinxcontrib-mermaid.md").read_text()
    # Liquid tags in package text are neutralized
    assert "{{ x }}" not in page.split("---", 2)[2]
    furo = (tmp_path / "_sphinx" / "furo.md").read_text()
    # the Health card: our score; no Scorecard data was fetched, so nothing about Scorecard
    assert 'id="score">Health</h2>' in furo and "Not scanned by the" not in furo
    # once it is, a package it has no result for says so
    build.render(pkgs, config, tmp_path, "2025-11-24", history, scorecard_loaded=True)
    assert "Not scanned by the" in (tmp_path / "_sphinx" / "furo.md").read_text()
    assert "<dt>Used by" in furo and '<a class="sphinx-related-chip" href="/sphinx/sphinx-autobuild">' in furo
    assert 'id="timeline"' in furo
    assert '1 <a class="fancy-link" href="https://github.com/pradyunsg/furo/issues" rel="noopener">issue</a>' in furo
    assert '15 <a class="fancy-link" href="https://github.com/pradyunsg/furo/pulls" rel="noopener">PRs</a>' in furo
    assert '1.2k <a class="fancy-link" href="https://github.com/pradyunsg/furo/forks" rel="noopener">forks</a>' in furo
    # header: category chips and links
    assert '<a class="sphinx-chip sphinx-chip-cat" href="/sphinx/themes">' in furo
    assert 'class="sphinx-head-link" href="https://pypi.org/project/furo/"' in furo and "<h2>Details</h2>" not in furo
    # no GitHub counts, no row
    assert "<dt>GitHub</dt>" not in page
    # topics feed categories but aren't listed
    assert "<th>GitHub topics</th>" not in furo
    noindex = (tmp_path / "_sphinx" / "sphinx-old-thing.md").read_text()
    assert "robots: noindex" in noindex and "sitemap: false" in noindex

    # categories with no packages get no page
    assert (tmp_path / "sphinx" / "themes.md").exists()
    assert 'href="/sphinx/packages#cat=themes"' in (tmp_path / "sphinx" / "themes.md").read_text()
    assert not (tmp_path / "sphinx" / "requirements.md").exists()

    data = json.loads((tmp_path / "assets" / "json" / "sphinx.json").read_text())
    assert [p["s"] for p in data["packages"]][:2] == ["myst-parser", "furo"]
    assert {c["slug"] for c in data["categories"]} >= {"themes", "markdown"}
    assert data["history"]["issues"] == history["issues"]
    index = (tmp_path / "sphinx" / "index.md").read_text()
    stats = (tmp_path / "sphinx" / "stats.md").read_text()
    # the charts live on their own page, and how it's all worked out on the About page; the
    # overview links to both
    assert "permalink: /sphinx/stats" in stats and 'id="sphinx-history"' in stats
    assert 'class="sphinx-chart' not in index and 'href="/sphinx/stats"' in index
    about = (tmp_path / "sphinx" / "about.md").read_text()
    assert "permalink: /sphinx/about" in about and 'id="scoring"' in about and 'id="how-its-ranked"' not in index
    # every page ends with the shared footer
    for page in (index, stats, about, (tmp_path / "_sphinx" / "furo.md").read_text()):
        assert 'class="sphinx-footer"' in page and "updated Nov 24, 2025" in page
    # the overview previews the top packages and links to the explorer, which has the controls
    assert 'action="/sphinx/packages"' in index and 'id="sphinxQuery"' not in index
    # top extensions and top themes get separate rows, each linking to the full list
    assert "Top extensions" in index and 'href="/sphinx/packages#type=extension"' in index
    assert "Top themes" in index and 'href="/sphinx/themes"' in index
    # the category directory, grouped as projects.yaml says, names each category's top packages as links
    assert 'class="sphinx-directory"' in index and "<h3>Look and feel</h3>" in index
    assert '<a href="/sphinx/furo">furo</a>' in index
    explorer = (tmp_path / "sphinx" / "packages.md").read_text()
    assert "permalink: /sphinx/packages" in explorer and 'id="sphinxQuery"' in explorer
    assert 'id="sphinx-more"' not in explorer
    # new-packages, score, and stars/downloads charts, and the first-release year they need; the
    # fixtures have no Scorecard results, so no OpenSSF toggle or checks chart
    assert 'data-source="ossf"' not in stats and 'id="sphinx-ossf-checks"' not in stats and "ossf" not in data
    assert all(f'id="sphinx-{c}"' in stats for c in ("growth", "scores", "points", "scatter"))
    # only packages without a working source link carry "ns"
    assert all("ns" not in p for p in data["packages"])
    furo = next(p for p in data["packages"] if p["s"] == "furo")
    assert furo["f"] == packages["furo"]["first_released"].year


def test_open_counts():
    items = [["2025-01-01", "2025-01-03"], ["2025-01-02", None]]
    days = [date(2024, 12, 31), date(2025, 1, 1), date(2025, 1, 2), date(2025, 1, 3), date(2025, 2, 1)]
    # closed on a day means not open at the end of it
    assert build.open_counts(items, days) == [0, 1, 2, 1, 1]


def test_history_series():
    series = build.history_series(build.load_history(FIXTURES), TODAY)
    assert series["repo"] == "sphinx-doc/sphinx" and series["step"] == 7
    # weekly, ending on today, starting within a week of the first item
    start = date.fromisoformat(series["start"])
    assert date(2025, 10, 1) <= start < date(2025, 10, 8)
    assert (TODAY - start).days % 7 == 0
    assert len(series["issues"]) == len(series["prs"]) == (TODAY - start).days // 7 + 1
    assert series["issues"][-1] == 2 and series["prs"][-1] == 1
    assert build.history_series(None, TODAY) is None
    assert build.history_series({"repo": "a/b", "issues": [], "prs": []}, TODAY) is None


def tip_titles(row, ptype="extension"):
    row = {"project": "x", "project_urls": [], **row}
    pkg = {
        "slug": "x", "type": ptype, "classifiers": row.get("classifiers") or [],
        "license": build.clean_license(row), "links": build.links(row, "x", github_repo(row)),
    }
    return [t["title"] for t in build.maintainer_tips(pkg, row)]


GOOD = {
    "summary": "Does a thing",
    "project_urls": ["Source, https://github.com/a/x"],
    "classifiers": ["Framework :: Sphinx :: Extension", "Programming Language :: Python :: 3.13"],
    "license_expression": "MIT",
}


def test_tips_none_when_complete():
    assert tip_titles(GOOD) == []


def test_tips_source_link():
    assert tip_titles({**GOOD, "project_urls": []}) == ["Link the source code"]
    # labels without URLs (a BigQuery quirk): unknown, so no tip
    assert tip_titles({**GOOD, "project_urls": ["Documentation", "Source"]}) == []


@pytest.mark.parametrize("ptype, classifiers, expected", [
    ("extension", ["Framework :: Sphinx"], "Add the Sphinx extension classifier"),
    ("theme", [], "Add the Sphinx theme classifier"),
    ("other", [], "Add the Sphinx classifiers"),
    ("other", ["Framework :: Sphinx"], None),
    ("domain", ["Framework :: Sphinx :: Extension"], None),
])
def test_tips_sphinx_classifier(ptype, classifiers, expected):
    titles = tip_titles({**GOOD, "classifiers": classifiers + ["Programming Language :: Python :: 3.13"]}, ptype)
    assert (expected in titles) if expected else not any("classifier" in t for t in titles)


@pytest.mark.parametrize("slug, override, expected", [
    ("m2r2", None, ['"Framework :: Sphinx",', '"Framework :: Sphinx :: Extension",']),
    ("ou-book-theme", None, ['"Framework :: Sphinx",', '"Framework :: Sphinx :: Theme",']),
    ("sphinx-lint", "other", ['"Framework :: Sphinx",']),
])
def test_tips_sphinx_classifier_guess(slug, override, expected):
    row = {"project": slug, **GOOD, "classifiers": ["Programming Language :: Python :: 3.13"]}
    pkg = {"slug": slug, "type": "other", "classifiers": row["classifiers"],
           "license": "MIT", "links": build.links(row, slug, "a/x")}
    tip = build.maintainer_tips(pkg, row, override)[0]
    assert [line.strip() for line in tip["snippet"].splitlines()[1:-1]] == expected


def test_tips_summary():
    assert "Add a summary" in tip_titles({**GOOD, "summary": None})
    assert "Add a summary" in tip_titles({**GOOD, "summary": "  "})
    row = {"project": "x", **GOOD, "summary": None}
    pkg = {"type": "extension", "classifiers": GOOD["classifiers"], "license": "MIT",
           "links": build.links(row, "x", "a/x")}
    # without a projects.yaml summary, the page has no description and is noindexed
    assert "search engines" in build.maintainer_tips(pkg, row)[0]["text"]
    assert "search engines" not in build.maintainer_tips({**pkg, "summary": "Stand-in"}, row)[0]["text"]


def test_tips_license():
    no_license = {**GOOD, "license_expression": None}
    assert "Declare the license" in tip_titles(no_license)
    pasted = {**no_license, "license": "MIT License\n\nPermission is hereby granted...",
              "classifiers": GOOD["classifiers"] + ["License :: OSI Approved :: MIT License"]}
    row = {"project": "x", **pasted}
    pkg = {"type": "extension", "classifiers": pasted["classifiers"],
           "license": build.clean_license(row), "links": build.links(row, "x", "a/x")}
    tip = [t for t in build.maintainer_tips(pkg, row) if t["title"] == "Declare the license"][0]
    assert "full license text" in tip["text"] and 'license = "MIT"' in tip["snippet"]
    # a license classifier alone is enough
    assert "Declare the license" not in tip_titles({**no_license, "classifiers": pasted["classifiers"]})


def test_repair_project_urls(monkeypatch):
    import download
    from common import urls_missing

    class Resp:
        def __init__(self, data):
            self.data = data

        def raise_for_status(self):
            pass

        def json(self):
            return self.data

    calls = []

    def fake_get(url, timeout):
        calls.append(url)
        if "gone" in url:
            raise download.requests.ConnectionError("down")
        return Resp({"info": {"project_urls": {"Documentation": "https://x.readthedocs.io",
                                                "Source": "https://github.com/a/x"}}})

    monkeypatch.setattr(download.requests, "get", fake_get)
    rows = [
        {"project": "x", "version": "1.0", "project_urls": ["Documentation", "Source"]},
        {"project": "ok", "version": "2.0", "project_urls": ["Source, https://github.com/a/ok"]},
        {"project": "gone", "version": "3.0", "project_urls": ["Homepage"]},
    ]
    assert [urls_missing(r) for r in rows] == [True, False, True]
    download.repair_project_urls(rows)
    assert calls == ["https://pypi.org/pypi/x/1.0/json", "https://pypi.org/pypi/gone/3.0/json"]
    assert rows[0]["project_urls"] == ["Documentation, https://x.readthedocs.io", "Source, https://github.com/a/x"]
    assert github_repo(rows[0]) == "a/x"
    # a failed fetch leaves the row alone
    assert rows[2]["project_urls"] == ["Homepage"]


def test_growth_summary(packages):
    summary = build.growth_summary(list(packages.values()))
    years = [p["first_released"].year for p in packages.values() if p["first_released"]]
    assert summary["first"] == min(years) and summary["last"] == max(years)
    assert summary["peak_count"] == years.count(summary["peak"])
    assert build.growth_summary([]) is None



def test_drop_deleted(monkeypatch):
    import download

    class Resp:
        def raise_for_status(self):
            pass

        def json(self):
            return {"projects": [{"name": "Live_Pkg"}, {"name": "other"}]}

    monkeypatch.setattr(download.requests, "get", lambda url, timeout, headers: Resp())
    rows = [{"project": "live-pkg"}, {"project": "gone"}]
    assert download.drop_deleted(rows) == [{"project": "live-pkg"}]

    def down(url, timeout, headers):
        raise download.requests.ConnectionError("down")

    monkeypatch.setattr(download.requests, "get", down)
    assert download.drop_deleted(rows) == rows


def test_drop_empty(monkeypatch):
    import download

    class Resp:
        def __init__(self, status_code):
            self.status_code = status_code

    calls = []

    def fake_get(url, timeout):
        calls.append(url)
        return Resp(404 if "empty" in url else 200)

    monkeypatch.setattr(download.requests, "get", fake_get)
    rows = [{"project": "popular"}, {"project": "empty"}, {"project": "quiet"}]
    kept = download.drop_empty(rows, {"popular": 5000, "empty": 1, "quiet": 3})
    assert kept == [{"project": "popular"}, {"project": "quiet"}]
    # only near-zero-download projects are checked
    assert calls == ["https://pypi.org/pypi/empty/json", "https://pypi.org/pypi/quiet/json"]


def test_requirements():
    row = {"requires_dist": ["Sphinx (>=7)", "sphinx_design[extra]>=0.5", "furo ; python_version < '3.12'",
                             'pytest ; extra == "testing"', "myst-parser; extra=='docs'"]}
    assert build.requirements(row) == {"sphinx", "sphinx-design", "furo"}
    assert build.requirements({"requires_dist": None}) == set()


def test_dependencies(packages):
    # extras (myst-parser for docs) and self-dependencies don't count; sphinx isn't listed
    assert [p["slug"] for p in packages["sphinx-autobuild"]["depends_on"]] == ["furo"]
    assert [p["slug"] for p in packages["sphinxcontrib-mermaid"]["depends_on"]] == ["furo"]
    assert [p["slug"] for p in packages["furo"]["used_by"]] == \
        [p["slug"] for p in sorted([packages["sphinx-autobuild"], packages["sphinxcontrib-mermaid"]], key=build.rank_key)]
    assert packages["myst-parser"]["used_by"] == [] and packages["furo"]["depends_on"] == []


def test_fetch_github_marks_not_found(monkeypatch):
    import download

    # a/live redirects: GitHub answers with the repo's current name
    node = {"nameWithOwner": "a/new-name", "stargazerCount": 5, "forkCount": 1, "issues": {"totalCount": 2}, "pullRequests": {"totalCount": 0},
            "isArchived": False, "pushedAt": "2026-01-01T00:00:00Z", "repositoryTopics": {"nodes": []}}

    class Resp:
        status_code = 200

        def raise_for_status(self):
            pass

        def json(self):
            # sorted: a/deleted (r0), a/flaky (r1), a/live (r2)
            return {"data": {"r0": None, "r1": None, "r2": node},
                    "errors": [{"type": "NOT_FOUND", "path": ["r0"]}, {"type": "INTERNAL", "path": ["r1"]}]}

    monkeypatch.setenv("GITHUB_TOKEN", "x")
    monkeypatch.setattr(download.requests, "post", lambda url, json, headers, timeout: Resp())
    out = download.fetch_github({"a/live", "a/deleted", "a/flaky"})
    assert out["a/live"]["stars"] == 5
    assert out["a/live"]["renamed_to"] == "a/new-name"
    assert out["a/deleted"] == {"gone": True}
    # other errors aren't proof the repo is gone
    assert "a/flaky" not in out


def test_gone_repos(config):
    metadata, downloads, github, _ = build.load_raw(FIXTURES)
    github = {**github, "mgaitan/sphinxcontrib-mermaid": {"gone": True}}
    pkgs = {p["slug"]: p for p in build.build_packages(config, metadata, downloads, github, TODAY)}
    # no Source button, and a tip to fix the link instead of adding one
    mermaid = pkgs["sphinxcontrib-mermaid"]
    assert "repo" not in mermaid["links"] and mermaid["pushed"] is None
    titles = [t["title"] for t in mermaid["tips"]]
    assert "Fix the source link" in titles and "Link the source code" not in titles
    assert "repo" in pkgs["furo"]["links"]
    # the explorer's "No source link" filter
    flags = {p["s"]: p.get("ns") for p in build.explorer_json(list(pkgs.values()), [], "2025-11-24")["packages"]}
    assert flags["sphinxcontrib-mermaid"] is True and flags["furo"] is None


def test_repo_override(config):
    from common import package_repo, repo_overrides

    config = {**config, "overrides": {**config["overrides"], "Furo": {"repo": "PradyunSG/furo"}}}
    overrides = repo_overrides(config)
    assert overrides["furo"] == "pradyunsg/furo"
    assert package_repo({"project": "furo", "project_urls": []}, overrides) == "pradyunsg/furo"
    assert package_repo({"project": "x", "project_urls": ["Source, https://github.com/a/x"]}, overrides) == "a/x"

    metadata, downloads, github, _ = build.load_raw(FIXTURES)
    # furo's PyPI metadata without any links: the override still finds its repo
    metadata = [{**r, "project_urls": [], "home_page": None} if r["project"] == "furo" else r for r in metadata]
    furo = {p["slug"]: p for p in build.build_packages(config, metadata, downloads, github, TODAY)}["furo"]
    assert furo["links"]["repo"] == "https://github.com/pradyunsg/furo"
    assert furo["pushed"] == date(2025, 10, 1)
    # PyPI still lacks the link, so the tip stays
    tip = next(t for t in furo["tips"] if t["title"] == "Link the source code")
    assert tip["text"] == "PyPI lists no repository URL."


def test_moved_repo(config):
    # PyPI links a repo that's gone; projects.yaml says where the project moved
    config = {**config, "overrides": {**config["overrides"], "sphinxcontrib-mermaid": {"repo": "new-org/mermaid"}}}
    metadata, downloads, github, _ = build.load_raw(FIXTURES)
    github = {**github, "mgaitan/sphinxcontrib-mermaid": {"gone": True}, "new-org/mermaid": {"pushed_at": "2025-06-01T00:00:00Z"}}
    mermaid = {p["slug"]: p for p in build.build_packages(config, metadata, downloads, github, TODAY)}["sphinxcontrib-mermaid"]
    assert mermaid["links"]["repo"] == "https://github.com/new-org/mermaid" and mermaid["pushed"] == date(2025, 6, 1)
    tip = next(t for t in mermaid["tips"] if t["title"] == "Fix the source link")
    assert "now lives" in tip["text"] and 'Source = "https://github.com/new-org/mermaid"' in tip["snippet"]


def test_bundled_with_sphinx(config):
    # Sphinx's own requirements mark a listed package as bundled
    metadata, downloads, github, _ = build.load_raw(FIXTURES)
    metadata = [{**r, "requires_dist": ["sphinxcontrib-mermaid>=1", "docutils"]} if r["project"] == "sphinx" else r
                for r in metadata]
    pkgs = build.build_packages(config, metadata, downloads, github, TODAY)
    by_slug = {p["slug"]: p for p in pkgs}
    assert by_slug["sphinxcontrib-mermaid"]["bundled"] and not by_slug["furo"]["bundled"]
    # ranked last, and nobody's "similar" pick
    assert pkgs[-1]["slug"] == "sphinxcontrib-mermaid"
    assert all(r["slug"] != "sphinxcontrib-mermaid" for p in pkgs for r in p["related"])
    flags = {p["s"]: p.get("b") for p in build.explorer_json(pkgs, [], "2025-11-24")["packages"]}
    assert flags["sphinxcontrib-mermaid"] is True and flags["furo"] is None


def test_inactive_packages_are_dropped(config):
    row = {"project": "sphinx-done", "name": "sphinx-done", "summary": "A Sphinx extension",
           "classifiers": ["Framework :: Sphinx :: Extension", build.INACTIVE]}
    assert build.build_packages(config, [row], {}, {}, TODAY) == []


def test_recent_push_counts_as_activity(packages, config):
    row = {"project": "sphinx-stable", "name": "sphinx-stable", "summary": "A Sphinx extension",
           "classifiers": ["Framework :: Sphinx :: Extension"], "upload_time": "2021-06-01T00:00:00+00:00",
           "project_urls": ["Repository, https://github.com/me/sphinx-stable"]}
    github = {"me/sphinx-stable": {"pushed_at": "2025-11-01T00:00:00Z"}}
    assert build.build_packages(config, [row], {}, {}, TODAY)[0]["score"] == 1
    assert build.build_packages(config, [row], {}, github, TODAY)[0]["score"] == 5


def test_score_parts_explain_the_score():
    parts = build.score_parts(5_000, date(2024, 6, 1), TODAY, "release")
    assert [(p["points"], p["max"]) for p in parts] == [(2, 5), (3, 4), (1, 1)]
    assert parts[0]["next"] == "10k+ downloads for the next point"
    assert parts[1]["value"] == "Release in Jun 2024"
    assert parts[1]["next"] == "a release or push to earn all 4 points"
    missing = build.score_parts(5_000, None, TODAY, missing=["Sphinx classifier", "source link"])[2]
    assert (missing["points"], missing["value"]) == (0, "No Sphinx classifier or source link")
    top = build.score_parts(2_000_000, TODAY, TODAY, "push")
    assert [p["points"] for p in top] == [5, 4, 1] and all(p["next"] is None for p in top)


def test_rank_within_type(packages):
    ranked = [p for p in packages.values() if p.get("rank")]
    assert all(p["rank"] <= p["rank_of"] for p in ranked)
    assert not any(p.get("rank") for p in packages.values() if p["bundled"])


def test_score_distribution(packages):
    dist = build.score_distribution(list(packages.values()))
    scored = [p for p in packages.values() if not p["bundled"]]
    assert dist["count"] == len(scored) == sum(dist["total"])
    assert [p["label"] for p in dist["parts"]] == ["Downloads", "Latest activity", "PyPI metadata"]
    assert all(sum(p["counts"]) == len(scored) for p in dist["parts"])
    assert [len(p["counts"]) for p in dist["parts"]] == [6, 5, 2]
    assert [len(p["levels"]) for p in dist["parts"]] == [6, 5, 2]
    assert dist["parts"][0]["levels"][4] == "100k+ downloads in the last 30 days"
    assert dist["parts"][1]["levels"][4] == "Last release or push under a year ago"


@pytest.mark.parametrize("repo, renamed_to, expected", [
    ("fossasia/sphinx_fossasia_theme", "fossasia/eventyay-plugin-cookiecutter", "fossasia/eventyay-plugin-cookiecutter"),
    ("someone/sphinx-foo", "org/sphinx-foo", None),  # moved owner
    ("me/Sphinx_Foo", "me/sphinx-foo", None),  # case and separators
    ("me/sphinx-foo", None, None),
])
def test_renamed_repo(repo, renamed_to, expected):
    assert build.renamed_repo(repo, renamed_to) == expected


@pytest.mark.parametrize("override, pypi_repo, gone, expected", [
    ("pyOpenSci/pyos-sphinx-theme", None, False, None),  # PyPI still names none
    ("pyOpenSci/pyos-sphinx-theme", "pyopensci/pyos-sphinx-theme", False, "redundant"),
    ("me/new-home", "me/old-home", False, "conflicts"),
    ("me/new-home", "me/old-home", True, None),  # stands in for a deleted repo
    (None, "me/thing", False, None),
])
def test_stale_override(override, pypi_repo, gone, expected):
    assert build.stale_override(override, pypi_repo, gone) == expected


def test_new_packages_are_recent_and_by_downloads(packages):
    today = TODAY
    new = build.new_packages(list(packages.values()), today)
    assert all((today - p["first_released"]).days < build.NEW_DAYS for p in new)
    assert not any(p["bundled"] for p in new)
    assert [p["downloads"] for p in new] == sorted((p["downloads"] for p in new), reverse=True)
    # everything is new if the window covers all of history
    old = [p for p in packages.values() if p["first_released"] and not p["bundled"]]
    assert len(build.new_packages(list(packages.values()), today, days=10**5)) == len(old)


def test_archived_packages_are_dropped(config):
    row = {"project": "sphinx-old", "name": "sphinx-old", "summary": "A Sphinx extension",
           "classifiers": ["Framework :: Sphinx :: Extension"],
           "project_urls": ["Source, https://github.com/me/sphinx-old"]}
    assert build.build_packages(config, [row], {}, {}, TODAY)
    assert build.build_packages(config, [row], {}, {"me/sphinx-old": {"archived": True}}, TODAY) == []


def test_inactive_packages_are_explorer_cards(config):
    def row(name, released, classifiers=()):
        return {"project": name, "name": name, "summary": "A Sphinx extension",
                "classifiers": ["Framework :: Sphinx :: Extension", *classifiers], "upload_time": released,
                "project_urls": [f"Source, https://github.com/me/{name}"]}
    rows = [row("sphinx-live", "2025-01-01T00:00:00Z"),
            row("sphinx-quiet", "2020-01-01T00:00:00Z"),  # nearly 6 years before TODAY
            row("sphinx-pushed", "2020-01-01T00:00:00Z"),  # ...but committed to this year
            row("sphinx-done", "2025-01-01T00:00:00Z", ["Development Status :: 7 - Inactive"]),
            row("sphinx-frozen", "2025-01-01T00:00:00Z")]
    github = {"me/sphinx-pushed": {"pushed_at": "2025-06-01T00:00:00Z"}, "me/sphinx-frozen": {"archived": True}}
    inactive = []
    packages = build.build_packages(config, rows, {"sphinx-quiet": 50}, github, TODAY, inactive)
    assert [p["slug"] for p in packages] == ["sphinx-live", "sphinx-pushed"]
    assert {p["slug"]: p["inactive"] for p in inactive} == \
        {"sphinx-quiet": "dormant", "sphinx-done": "pypi", "sphinx-frozen": "archived"}
    cards = build.explorer_json(packages, [], "2025-11-24", inactive=inactive)
    assert [p["s"] for p in cards["packages"]] == ["sphinx-live", "sphinx-pushed"]
    # most downloaded first, with the reason; the score is only for sorting (cards hide it), no stars
    assert cards["inactive"][0] == {"n": "sphinx-quiet", "s": "sphinx-quiet", "t": "extension",
                                    "d": "A Sphinx extension", "c": [], "dl": 50, "sc": 1, "r": "2020-01-01",
                                    "x": "No release or commit in 5+ years"}


def test_sphinx_dependencies_get_unranked_pages(config):
    rows = [{"project": "sphinx-ext", "name": "sphinx-ext", "summary": "A Sphinx extension",
             "classifiers": ["Framework :: Sphinx :: Extension"], "upload_time": "2025-01-01T00:00:00Z",
             "requires_dist": ["docutils>=0.20", "sphinx>=7"], "project_urls": ["Source, https://github.com/me/sphinx-ext"]},
            # Sphinx itself is on the ignore list, but gets a page alongside its dependencies
            {"project": "sphinx", "name": "Sphinx", "summary": "Python documentation generator", "classifiers": [],
             "upload_time": "2025-06-01T00:00:00Z", "requires_dist": ["docutils", "jinja2"]},
            # in metadata.json once download.py has fetched it, with its release history
            {"project": "jinja2", "name": "Jinja2", "summary": "A templating engine", "classifiers": [],
             "upload_time": "2025-03-01T00:00:00Z", "project_urls": ["Source, https://github.com/pallets/jinja"]}]
    deps = {"packages": [
        {"slug": "sphinx", "name": "Sphinx", "version": "9.1", "requires": ["docutils", "jinja2", "alabaster"]},
        # not fetched yet: built from pip's report
        {"slug": "docutils", "name": "docutils", "version": "0.22", "requires": [], "summary": "Docutils",
         "project_urls": ["Homepage, https://docutils.sourceforge.io"], "classifiers": []},
        {"slug": "jinja2", "name": "Jinja2", "version": "3.1", "requires": []},
        # an ecosystem package isn't a "dependency" page
        {"slug": "alabaster", "name": "alabaster", "version": "1.0", "requires": [],
         "classifiers": ["Framework :: Sphinx :: Theme"]}]}
    dependencies = []
    packages = build.build_packages(config, rows, {"docutils": 5000}, {}, TODAY, [], deps, dependencies)
    assert [p["slug"] for p in packages] == ["sphinx-ext"]
    by_slug = {p["slug"]: p for p in dependencies}
    assert sorted(by_slug) == ["docutils", "jinja2", "sphinx"]
    assert by_slug["sphinx"]["core"] and by_slug["sphinx"]["type"] == "core"
    # kept out of the dependency links, or nearly every package would list it
    assert by_slug["sphinx"]["depends_on"] == [] and by_slug["sphinx"]["used_by"] == []
    docutils = by_slug["docutils"]
    assert docutils["type"] == "dependency" and docutils["type_label"] == "dependency"
    assert docutils["downloads"] == 5000 and docutils["categories"] == [] and not docutils.get("rank")
    assert by_slug["jinja2"]["released"] == date(2025, 3, 1)
    # linked both ways with the ecosystem
    assert [p["slug"] for p in docutils["used_by"]] == ["sphinx-ext"]
    assert [p["slug"] for p in packages[0]["depends_on"]] == ["docutils"]
    # without `dependencies`, nothing changes
    assert [p["slug"] for p in build.build_packages(config, rows, {}, {}, TODAY, None, deps)] == ["sphinx-ext"]


def test_attach_scorecard():
    pkgs = [{"github_url": "https://github.com/PradyunSG/furo"}, {"github_url": None}, {"github_url": "https://github.com/me/x"},
            {"github_url": "https://github.com/me/unscanned"}]
    scorecard = {"me/unscanned": {"missing": True, "fetched": "2026-12-01"},
                 "pradyunsg/furo": {"date": "2026-11-24", "score": 6.4, "checks": [
        {"name": "Maintained", "score": 10, "reason": "30 commits"}, {"name": "Code-Review", "score": -1, "reason": "?"}]}}
    build.attach_scorecard(pkgs, scorecard)
    furo = pkgs[0]["scorecard"]
    assert furo["score"] == 6.4 and furo["date"] == date(2026, 11, 24)
    assert furo["url"] == "https://scorecard.dev/viewer/?uri=github.com/PradyunSG/furo"
    assert [c["name"] for c in furo["checks"]] == ["Code-Review", "Maintained"]  # alphabetical
    assert furo["counts"] == {"pass": 1, "partly": 0, "fail": 0, "unscored": 1}
    assert pkgs[1]["scorecard"] is None and pkgs[2]["scorecard"] is None  # off GitHub; not fetched
    assert pkgs[3]["scorecard"] is None  # fetched, but Scorecard hasn't scanned it


def test_ossf_distribution():
    def sc(score, **checks):
        return {"score": score, "checks": [{"name": n, "score": v} for n, v in checks.items()]}
    pkgs = [
        {"github_url": "https://github.com/me/a", "scorecard": sc(3.4, Fuzzing=0, Maintained=10)},
        # shares me/a's repository (case aside): counted once
        {"github_url": "https://github.com/Me/A", "scorecard": sc(3.4, Fuzzing=0, Maintained=10)},
        {"github_url": "https://github.com/me/b", "scorecard": sc(10.0, Fuzzing=-1, Maintained=5, Vulnerabilities=10)},
        {"github_url": "https://github.com/me/c", "scorecard": sc(0.2, Fuzzing=0, Maintained=8)},
        {"github_url": "https://github.com/me/d", "scorecard": None},
        {"github_url": None},
    ]
    dist = build.ossf_distribution(pkgs)
    assert dist["count"] == 3 == sum(dist["total"])
    assert dist["total"][3] == dist["total"][10] == dist["total"][0] == 1  # rounded down
    # most passing first; Vulnerabilities ran on 1 of 3 repositories, so it's left out
    assert dist["checks"] == [{"name": "Maintained", "label": "Maintained", "counts": [0, 1, 2], "unscored": 0},
                              {"name": "Fuzzing", "label": "Fuzzing", "counts": [2, 0, 0], "unscored": 1}]
    assert [b["name"] for b in dist["bands"]] == ["Fail", "Partly", "Pass"]
    assert build.ossf_distribution([{"github_url": None}]) == {"count": 0, "total": [0] * 11, "checks": [],
                                                               "bands": dist["bands"]}


def test_category_groups():
    config = {"category_groups": [{"slug": "look", "name": "Look and feel"}, {"slug": "empty", "name": "Empty"}]}
    cats = [{"slug": "layout", "group": "look"}, {"slug": "themes", "group": "look"}, {"slug": "odd"}]
    by_cat = {"layout": [1], "themes": [1, 2, 3], "odd": [1]}
    groups = build.category_groups(config, cats, by_cat)
    # in projects.yaml's order, biggest category first; empty groups dropped, strays in "More"
    assert [(g["name"], [c["slug"] for c in g["categories"]]) for g in groups] == \
        [("Look and feel", ["themes", "layout"]), ("More", ["odd"])]


def test_dependency_graph():
    def pkg(slug, requires=()):
        return {"name": slug, "slug": slug, "version": "1.0", "requires": list(requires), "skipped": []}
    deps = {"python": "3.12", "platform": "linux", "packages": [
        pkg("sphinx", ["alabaster", "jinja2", "requests", "markupsafe"]), pkg("alabaster"),
        pkg("jinja2", ["markupsafe"]), pkg("markupsafe"), pkg("requests", ["idna"]), pkg("idna"),
        pkg("unrelated")]}
    graph = build.dependency_graph(deps, pages={"alabaster"}, ecosystem={"alabaster", "sphinx"})
    at = {n["slug"]: n for n in graph["nodes"]}
    assert "unrelated" not in at  # not reachable from Sphinx
    w = build.DEP_NODE[0] + build.DEP_GAP[0]  # one column
    # columns by longest path: markupsafe is needed directly and through jinja2, so it sits after jinja2
    assert [at[s]["x"] // w for s in ("sphinx", "alabaster", "jinja2", "markupsafe", "idna")] == [0, 1, 1, 2, 2]
    # ecosystem first in Sphinx's column; pages link here, the rest to PyPI
    column = sorted((n for n in graph["nodes"] if n["x"] == w), key=lambda n: n["y"])
    assert [n["slug"] for n in column] == ["alabaster", "jinja2", "requests"]
    assert at["alabaster"]["href"] == "/sphinx/alabaster" and at["idna"]["href"] == "https://pypi.org/project/idna/"
    assert graph["counts"] == {"ecosystem": 1, "outside": 4}
    assert {(e["from"], e["to"]) for e in graph["edges"]} == {
        ("sphinx", "alabaster"), ("sphinx", "jinja2"), ("sphinx", "requests"), ("sphinx", "markupsafe"),
        ("jinja2", "markupsafe"), ("requests", "idna")}
    assert at["sphinx"]["ossf"] is None and graph["ossf"] is False
    scored = build.dependency_graph(deps, pages={"alabaster"}, ecosystem={"alabaster", "sphinx"}, ossf={"jinja2": 6.8}, downloads={"jinja2": 1200})
    assert {n["slug"]: n["ossf"] for n in scored["nodes"]}["jinja2"] == 6.8 and scored["ossf"] is True
    assert {n["slug"]: n["downloads"] for n in scored["nodes"]} == {**dict.fromkeys(at), "jinja2": 1200}
    # a requirement pip skipped on this platform is drawn, labelled, and left out of the counts
    win = {**deps, "packages": [{**p, "skipped": ["colorama"], "markers": {"colorama": "sys_platform == 'win32'"}}
                                if p["slug"] == "sphinx" else p for p in deps["packages"]]}
    graph = build.dependency_graph(win, pages={"alabaster"}, ecosystem={"alabaster", "sphinx"})
    at = {n["slug"]: n for n in graph["nodes"]}
    assert at["colorama"]["platform"] == "Windows only" and at["colorama"]["version"] is None
    assert "colorama" in at["sphinx"]["requires"] and graph["counts"] == {"ecosystem": 1, "outside": 4}
    assert any(e["to"] == "colorama" and e["platform"] for e in graph["edges"])
    assert graph["platforms"] == ["Windows only"]
    assert build.platform_label("") == "Some installs only"
    assert build.platform_label("sys_platform == 'win32'") == "Windows only"
    assert build.platform_label("python_version < '3.10'") == "Python <3.10 only"
    assert build.dependency_graph({"packages": [pkg("furo")]}, set(), set()) is None


def test_stars_are_chart_data_not_score(config):
    row = {"project": "sphinx-x", "name": "sphinx-x", "summary": "A Sphinx extension",
           "classifiers": ["Framework :: Sphinx :: Extension"],
           "project_urls": ["Source, https://github.com/me/sphinx-x"]}
    few = build.build_packages(config, [row], {}, {"me/sphinx-x": {"stars": 1}}, TODAY)[0]
    many = build.build_packages(config, [row], {}, {"me/sphinx-x": {"stars": 10**5}}, TODAY)[0]
    assert many["stars"] == 10**5 and many["score"] == few["score"]
    assert build.explorer_json([many], [], "2025-11-24")["packages"][0]["st"] == 10**5
    # the OpenSSF Scorecard score rides along only for scanned repositories
    assert "os" not in build.explorer_json([many], [], "2025-11-24")["packages"][0]
    assert build.explorer_json([{**many, "scorecard": {"score": 6.4}}], [], "2025-11-24")["packages"][0]["os"] == 6.4


def test_explorer_check_scores(config):
    """Each scanned package carries its score on every charted check, in the chart's order,
    for the explorer's #check= filter."""
    row = {"project": "sphinx-x", "name": "sphinx-x", "summary": "A Sphinx extension",
           "classifiers": ["Framework :: Sphinx :: Extension"],
           "project_urls": ["Source, https://github.com/me/sphinx-x"]}
    base = build.build_packages(config, [row], {}, {}, TODAY)[0]
    def scanned(slug, url, **checks):
        return {**base, "slug": slug, "github_url": url,
                "scorecard": {"score": 5.0, "checks": [{"name": n.replace("_", "-"), "score": v} for n, v in checks.items()]}}
    pkgs = [scanned("a", "https://github.com/me/a", Maintained=10, Code_Review=0),
            scanned("b", "https://github.com/me/b", Maintained=-1),
            {**base, "slug": "c"}]
    data = build.explorer_json(pkgs, [], "2025-11-24")
    assert [c["name"] for c in data["ossf"]["checks"]] == ["Maintained", "Code-Review"]
    oc = {p["s"]: p.get("oc") for p in data["packages"]}
    assert oc == {"a": [10, 0], "b": [-1, None], "c": None}  # None: the check didn't run; no list: not scanned


def test_same_repo(config):
    def row(name, url):
        return {"project": name, "name": name, "summary": "A Sphinx extension",
                "classifiers": ["Framework :: Sphinx :: Extension"], "project_urls": [f"Source, {url}"]}
    rows = [row("sphinx-a", "https://github.com/me/mono"), row("sphinx-b", "https://github.com/Me/mono/"),
            row("sphinx-c", "https://github.com/me/other")]
    pkgs = {p["slug"]: p for p in build.build_packages(config, rows, {"sphinx-b": 50}, {}, TODAY)}
    assert [p["slug"] for p in pkgs["sphinx-a"]["same_repo"]] == ["sphinx-b"]
    assert [p["slug"] for p in pkgs["sphinx-b"]["same_repo"]] == ["sphinx-a"]
    assert pkgs["sphinx-c"]["same_repo"] == []


def test_metadata_point_needs_classifier_and_source(config):
    row = {"project": "sphinx-meta", "name": "sphinx-meta", "summary": "A Sphinx extension",
           "classifiers": ["Framework :: Sphinx :: Extension"]}
    linked = {**row, "project_urls": ["Source, https://github.com/me/sphinx-meta"]}
    unclassified = {**linked, "classifiers": []}
    points = [build.build_packages(config, [r], {}, {}, TODAY)[0]["score_parts"][2]["points"]
              for r in (row, linked, unclassified)]
    assert points == [0, 1, 0]


def test_weekly_chart():
    chart = build.weekly_chart([10, 40, 20], date(2025, 11, 2))
    assert build.line_path(chart["counts"], chart["peak"]) == "M0.0,91.0 L300.0,4.0 L600.0,62.0"
    assert (chart["peak"], chart["end"]) == (40, date(2025, 11, 16))
    assert chart["label"] == "Weekly downloads since Nov 2025, peaking at 40 the week of Nov 9, 2025."
    assert build.weekly_chart([0, 0], date(2025, 11, 2)) is None
    assert build.weekly_chart([5], date(2025, 11, 2)) is None
    assert build.weekly_chart(None, date(2025, 11, 2)) is None


def test_attach_weekly(packages):
    pkgs = list(packages.values())
    build.attach_weekly(pkgs, build.read_raw(FIXTURES, "downloads_weekly.json"))
    assert packages["furo"]["weekly"]["peak"] == 350000
    assert packages["sphinx-old-thing"]["weekly"] is None  # no downloads to draw
    assert packages["myst-parser"]["weekly"] is None  # not in the file
    build.attach_weekly(pkgs, None)
    assert packages["furo"]["weekly"] is None


def test_category_trend():
    def pkg(slug, downloads, counts, bundled=False):
        return {"slug": slug, "name": slug, "downloads": downloads, "bundled": bundled,
                "weekly": build.weekly_chart(counts, date(2025, 11, 2)) if counts else None}
    pkgs = [pkg("a", 100, [30, 10, 5]), pkg("b", 300, [10, 30, 5]), pkg("c", 50, None),
            pkg("bundled", 900, [99, 99, 99], bundled=True)]
    trend = build.category_trend(pkgs)
    assert [s["slug"] for s in trend["series"]] == ["b", "a"]  # most downloaded first, no bundled
    assert trend["peak"] == 30
    assert trend["end"] == date(2025, 11, 16)
    assert json.loads(trend["json"])["series"][0]["counts"] == [10, 30, 5]
    assert build.category_trend(pkgs[:1]) is None  # nothing to compare


def test_release_span():
    today = date(2026, 12, 1)
    assert build.release_span(date(2022, 7, 1), today) == "over 4 years"
    assert build.release_span(date(2025, 10, 1), today) == "over 1 year"
    assert build.release_span(date(2026, 9, 1), today) == "in 3 months"
    assert build.release_span(date(2026, 11, 25), today) == "in 1 month"
    assert build.release_span(None, today) is None


def test_release_timeline():
    today = date(2026, 12, 1)
    releases = [["2022-07-01", "1.0.0"], ["2023-01-01", "1.1.0"], ["2024-01-01", "2.0.0"],
                ["2024-01-10", "3.0.0"], ["2026-06-01", "3.1.0"]]
    tl = build.release_timeline(releases, date(2022, 7, 1), date(2026, 6, 1), "3.1.0", date(2026, 11, 1), today)
    assert [t["major"] for t in tl["ticks"]] == [False, False, True, True, False]
    # 3.0 lands too close to 2.0 for its own label
    assert [t["label"] for t in tl["ticks"]] == [None, None, "2.0", None, None]
    assert tl["ticks"][0]["pos"] == 0 and tl["start"] == date(2022, 7, 1)
    assert [y["label"] for y in tl["years"]] == ["2023", "2024", "2025", "2026"]
    events = json.loads(tl["json"])
    assert events[-1] == {"pos": tl["commit"], "date": "Nov 1, 2026", "label": "Last commit", "commit": True}
    assert events[2]["label"] == "2.0.0" and events[2]["date"] == "Jan 1, 2024" and events[2]["day"] == "2024-01-01"
    # calendar versions have no majors
    cal = build.release_timeline([["2024-01-01", "2024.1"], ["2025-01-01", "2025.1"]], date(2024, 1, 1),
                                 None, None, None, today)
    assert not any(t["major"] for t in cal["ticks"]) and cal["commit"] is None
    # no release list yet: the first and latest releases
    bare = build.release_timeline(None, date(2020, 1, 1), date(2025, 1, 1), "1.2", None, today)
    assert [e["label"] for e in json.loads(bare["json"])] == ["First release", "1.2"]
    assert build.release_timeline(None, None, None, None, None, today) is None


def test_package_trend():
    def pkg(slug, downloads, counts, used_by=()):
        return {"slug": slug, "name": slug, "downloads": downloads, "used_by": list(used_by),
                "weekly": build.weekly_chart(counts, date(2025, 11, 2)) if counts else None}
    users = [pkg(f"u{i}", i, [i, i, i]) for i in range(1, 7)] + [pkg("nodata", 999, None)]
    trend = build.package_trend(pkg("base", 1000, [50, 40, 60], users))
    # the package first, then its most downloaded dependents with data, up to TREND_TOP lines
    assert [s["slug"] for s in trend["series"]] == ["base", "u6", "u5", "u4", "u3"]
    assert "packages that use it: u6, u5, u4, u3." in trend["label"]
    assert [s["color"] for s in trend["series"]] == [1, 2, 3, 4, 5]
    assert [(e["name"], e["color"], e["series"]) for e in trend["legend"]] == \
        [("base", 1, [0]), ("Top dependents", "dep", [1, 2, 3, 4])]
    # dependents start hidden, so the scale fits the package alone
    assert trend["legend"][1]["hidden"] and [s["hidden"] for s in trend["series"]] == [False, True, True, True, True]
    assert trend["peak"] == 60
    # all its dependents fit on the chart: just "Dependents"
    few = build.package_trend(pkg("few", 1000, [5, 5, 5], users[:2]))
    assert few["legend"][1]["name"] == "Dependents"
    alone = build.package_trend(pkg("solo", 10, [1, 2, 3]))
    assert [s["slug"] for s in alone["series"]] == ["solo"] and "use it" not in alone["label"]
    assert build.package_trend(pkg("none", 10, None, users)) is None
    # a Sphinx dependency (docutils) charts only itself
    dep = {**pkg("docutils", 10**6, [5, 6, 7], users), "dependency": True}
    assert [s["slug"] for s in build.package_trend(dep)["series"]] == ["docutils"]
    bundled = {**pkg("sphinxcontrib-jsmath", 10**6, [5, 6, 7], users), "bundled": True}
    assert [s["slug"] for s in build.package_trend(bundled)["series"]] == ["sphinxcontrib-jsmath"]


def test_same_owner(config):
    def row(name, url):
        return {"project": name, "name": name, "summary": "A Sphinx extension",
                "classifiers": ["Framework :: Sphinx :: Extension"], "project_urls": [f"Source, {url}"]}
    rows = [row("sphinx-a", "https://github.com/me/mono"), row("sphinx-b", "https://github.com/me/mono"),
            row("sphinx-c", "https://github.com/Me/other"), row("sphinx-d", "https://gitlab.com/me/x"),
            row("sphinx-e", "https://github.com/sphinx-contrib/e"), row("sphinx-f", "https://github.com/sphinx-contrib/f")]
    pkgs = {p["slug"]: p for p in build.build_packages(config, rows, {"sphinx-b": 50}, {}, TODAY)}
    # the same repo is listed on its own row, not again here
    assert [p["slug"] for p in pkgs["sphinx-a"]["same_owner"]] == ["sphinx-c"]
    assert [p["slug"] for p in pkgs["sphinx-c"]["same_owner"]] == ["sphinx-b", "sphinx-a"]
    assert pkgs["sphinx-d"]["same_owner"] == []  # not on GitHub
    assert pkgs["sphinx-e"]["same_owner"] == []  # shared org


def test_growing_packages():
    def pkg(slug, counts, bundled=False, age=400):
        return {"slug": slug, "bundled": bundled, "first_released": TODAY - timedelta(days=age),
                "weekly": {"counts": counts}}
    flat = [2_000] * 16
    rising = [2_000] * 12 + [4_000] * 4  # 8.7k -> 17.3k a month
    pkgs = [pkg("flat", flat), pkg("rising", rising), pkg("small", [10] * 12 + [100] * 4),
            pkg("young", rising, age=60), pkg("bundled", rising, bundled=True), pkg("none", None)]
    rows = build.growing_packages(pkgs, TODAY)
    assert [p["slug"] for p in rows] == ["rising"]  # flat didn't grow; the rest are filtered out
    assert rows[0]["growth"] == 100 and (rows[0]["before"], rows[0]["after"]) == (8667, 17333)


def test_repo_follower():
    def pkg(slug, downloads, bundled=False):
        return {"slug": slug, "downloads": downloads, "bundled": bundled, "same_repo": []}
    main, minor, alone, big_bundled = pkg("main", 100), pkg("minor", 10), pkg("alone", 5), pkg("core", 999, True)
    main["same_repo"], minor["same_repo"] = [minor, big_bundled], [main, big_bundled]
    assert not build.repo_follower(main)  # a bundled package doesn't take the repo's stars
    assert build.repo_follower(minor)
    assert not build.repo_follower(alone)


def test_package_breadcrumbs():
    pkg = {"name": "furo", "slug": "furo", "categories": ["no-page", "themes"]}
    data = json.loads(build.package_breadcrumbs(pkg, {"themes": "Themes"}).replace(build.SITE_URL, "https://x"))
    items = data["itemListElement"]
    assert data["@type"] == "BreadcrumbList"
    assert [i["name"] for i in items] == ["Sphinx Ecosystem", "Themes", "furo"]
    assert [i.get("item") for i in items] == ["https://x/sphinx/", "https://x/sphinx/themes", None]
    assert [i["position"] for i in items] == [1, 2, 3]


def test_breadcrumbs_escape_package_text():
    out = build.package_breadcrumbs({"name": "</script>{{ x }}", "slug": "p", "categories": []}, {})
    assert "</script>" not in out and "{{ x" not in out
    assert len(json.loads(out.replace(build.SITE_URL, ""))["itemListElement"]) == 2
