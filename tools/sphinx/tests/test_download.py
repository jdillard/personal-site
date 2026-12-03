import sys
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent))
import download  # noqa: E402


def test_release_dates():
    def up(version, day):
        return {"version": version, "upload_time": datetime(2024, 1, day, 12, tzinfo=timezone.utc)}
    # one entry per version at its first file's day, oldest first
    uploads = [up("1.1", 9), up("1.0", 5), up("1.0", 3), up("1.1", 8)]
    assert download.release_dates(uploads) == [["2024-01-03", "1.0"], ["2024-01-08", "1.1"]]


def test_sphinx_deps():
    def pkg(name, version, requires=()):
        return {"metadata": {"name": name, "version": version, "requires_dist": list(requires)}}
    report = {"environment": {"python_version": "3.12", "sys_platform": "linux"}, "install": [
        pkg("Sphinx", "9.1", ["Jinja2>=3", "colorama>=0.4; sys_platform == 'win32'", "pytest; extra == 'test'"]),
        pkg("Jinja2", "3.1", ["MarkupSafe>=2.0", 'Babel>=2.7 ; extra == "i18n"']),
        pkg("MarkupSafe", "3.0"),
    ]}
    deps = download.sphinx_deps(report)
    assert (deps["python"], deps["platform"]) == ("3.12", "linux")
    sphinx = next(p for p in deps["packages"] if p["slug"] == "sphinx")
    # extras are left out; a platform-only requirement pip didn't install is kept as skipped
    assert sphinx["requires"] == ["jinja2"] and sphinx["skipped"] == ["colorama"]
    assert sphinx["markers"] == {"colorama": "sys_platform == 'win32'"}
    assert next(p for p in deps["packages"] if p["slug"] == "jinja2")["requires"] == ["markupsafe"]


def test_incremental_history(monkeypatch):
    monkeypatch.setenv("GITHUB_TOKEN", "test")
    calls = []

    def page(nodes, more=False):
        return {"pageInfo": {"hasNextPage": more, "endCursor": "c"}, "nodes": nodes}

    def fake(query, variables):
        calls.append(variables)
        return {"data": {"rateLimit": {"remaining": 999, "resetAt": "x"}, "repository": {
            "issues": page([{"number": 2, "createdAt": "2026-11-30T00:00:00Z", "closedAt": "2026-12-01T00:00:00Z"}]),
            "pullRequests": page([
                {"number": 9, "createdAt": "2026-11-29T00:00:00Z", "closedAt": None, "updatedAt": "2026-12-01T00:00:00Z"},
                # updated before the last fetch: paging stops here even though GitHub has more
                {"number": 8, "createdAt": "2025-01-01T00:00:00Z", "closedAt": None, "updatedAt": "2025-06-01T00:00:00Z"},
            ], more=variables["since"] is not None)}}}

    monkeypatch.setattr(download, "github_graphql", fake)
    previous = {"repo": "sphinx-doc/sphinx", "fetched_at": "2026-11-28T00:00:00+00:00",
                "issues": {"1": ["2020-01-01", None], "2": ["2026-11-30", None]}, "prs": {"8": ["2025-01-01", None]}}
    out = download.fetch_history(previous)
    assert len(calls) == 1 and calls[0]["since"] == "2026-11-27T00:00:00+00:00"  # a day of overlap
    # merged by number: issue 2 closed, issue 1 kept, PR 9 added
    assert out["issues"] == {"1": ["2020-01-01", None], "2": ["2026-11-30", "2026-12-01"]}
    assert out["prs"] == {"8": ["2025-01-01", None], "9": ["2026-11-29", None]}
    # an old-format file (plain lists) means a full fetch
    calls.clear()
    download.fetch_history({"repo": "sphinx-doc/sphinx", "fetched_at": "x", "issues": [], "prs": []})
    assert calls[0]["since"] is None


def test_github_wait():
    class Resp:
        def __init__(self, status, headers):
            self.status_code, self.headers = status, headers
    assert download.github_wait(Resp(403, {"retry-after": "30"}), 0) == 30
    assert download.github_wait(Resp(403, {}), 1) == 120  # secondary limit, no header: back off by minutes
    assert download.github_wait(Resp(502, {}), 0) == 5


def test_scorecard_due():
    from datetime import date
    today = date(2026, 12, 3)
    previous = {"a/quiet": {}, "a/busy": {}}
    activity = {"a/quiet": "2026-06-01", "a/busy": "2026-12-01", "a/new": "2020-01-01"}
    # never fetched, or released/pushed in the last week; a quiet repo keeps its old result
    assert download.scorecard_due({"a/quiet", "a/busy", "a/new"}, activity, previous, today) == ["a/busy", "a/new"]


def test_fetch_scorecard(monkeypatch):
    from datetime import date
    monkeypatch.setattr(download, "SCORECARD_PAUSE", 0)

    class Resp:
        def __init__(self, status, body=None):
            self.status_code, self.headers, self._body = status, {}, body

        def json(self):
            return self._body

    body = {"date": "2026-11-30T12:00:00Z", "score": 6.1, "checks": [
        {"name": "Maintained", "score": 10, "reason": "30 commits", "details": ["long"]}]}
    calls = []

    def get(url, timeout):
        calls.append(url)
        # "me/stale": the CDN's cached 404, past which the API has a result
        if url.endswith("me/scanned") or "me/stale?fresh=" in url:
            return Resp(200, body)
        return Resp(404)

    monkeypatch.setattr(download.requests, "get", get)
    previous = {"me/quiet": {"date": "2026-08-01", "score": 5.0, "checks": []}, "me/gone": {"score": 1}}
    out = download.fetch_scorecard({"me/scanned", "me/unscanned", "me/stale", "me/quiet"}, {}, previous, date(2026, 12, 3))
    assert out["me/stale"]["score"] == 6.1 and any(u.endswith("me/stale?fresh=2026-12-03") for u in calls)
    assert out["me/scanned"] == {"date": "2026-11-30", "score": 6.1, "fetched": "2026-12-03",
                                 "checks": [{"name": "Maintained", "score": 10, "reason": "30 commits"}]}
    assert out["me/unscanned"] == {"missing": True, "fetched": "2026-12-03"}
    assert out["me/quiet"]["score"] == 5.0  # not due: kept
    assert "me/gone" not in out  # no longer one of our repos
