import json
import sys
from datetime import date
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
    assert build.score(0, None, None, False, TODAY) == 0
    assert build.score(10**6, 10**4, TODAY, False, TODAY) == 10
    # archived repos get no recency points
    assert build.score(10**6, 10**4, TODAY, True, TODAY) == 7


def test_license_expression_wins():
    assert build.clean_license({"license_expression": "MIT OR Apache-2.0", "license": "BSD"}) == "MIT OR Apache-2.0"


def test_license_falls_back_to_classifier(packages):
    assert packages["sphinxcontrib-mermaid"]["license"] == "BSD"
    assert packages["myst-parser"]["license"] == "MIT"
    assert packages["sphinx-old-thing"]["license"] is None


def test_ignore_and_overrides(packages):
    assert "sphinx" not in packages
    assert packages["sphinx-autobuild"]["type"] == "other"
    assert packages["furo"]["links"]["pepy"] == "https://pepy.tech/projects/furo"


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
    # no summary, 20 downloads, 2 stars
    assert not packages["sphinx-old-thing"]["indexable"]


def test_related_excludes_self(packages):
    for pkg in packages.values():
        assert pkg["slug"] not in {p["slug"] for p in pkg["related"]}


def test_release_years_are_continuous():
    pkgs = [{"released": date(2012, 5, 1)}, {"released": date(2015, 1, 1)}, {"released": None}]
    assert build.release_years(pkgs) == [2012, 2013, 2014, 2015]
    assert build.release_years([]) == []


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
    assert "1 open issue · 15 open pull requests · 1.2k forks" in furo
    # no GitHub counts, no row
    assert "open pull request" not in page
    noindex = (tmp_path / "_sphinx" / "sphinx-old-thing.md").read_text()
    assert "robots: noindex" in noindex and "sitemap: false" in noindex

    # categories with no packages get no page
    assert (tmp_path / "sphinx" / "themes.md").exists()
    assert not (tmp_path / "sphinx" / "requirements.md").exists()

    data = json.loads((tmp_path / "assets" / "json" / "sphinx.json").read_text())
    assert [p["s"] for p in data["packages"]][:2] == ["furo", "myst-parser"]
    assert {c["slug"] for c in data["categories"]} >= {"themes", "markdown"}
    assert data["history"]["issues"] == history["issues"]
    assert 'id="sphinx-history"' in (tmp_path / "sphinx" / "index.md").read_text()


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
