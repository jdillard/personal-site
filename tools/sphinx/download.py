"""Download raw data for the /sphinx explorer.

One BigQuery query against PyPI's public dataset (package metadata), one query
against ClickHouse's public PyPI mirror (weekly downloads for the last year, plus
the 30-day total; the same data in BigQuery scans ~450 GB per run), plus batched GitHub GraphQL lookups (stars,
archived, activity) and the open/close dates of every sphinx-doc/sphinx issue and PR. Writes JSON to tools/sphinx/raw/ for build.py, which runs offline.

Hits external services: BigQuery (needs GOOGLE_APPLICATION_CREDENTIALS or
another ADC login, and GCP_PROJECT), ClickHouse's public SQL endpoint (no
auth), GitHub (GITHUB_TOKEN, optional), and PyPI (no auth): its project index, to drop
deleted projects, and its JSON API for the few releases whose project_urls BigQuery lost.

    python tools/sphinx/download.py --dry-run   # print bytes each query would scan
    python tools/sphinx/download.py
"""
import argparse
import json
import os
import re
import subprocess
import sys
import tempfile
import time
from datetime import date, datetime, timedelta, timezone
from pathlib import Path

import requests
import yaml

sys.path.insert(0, str(Path(__file__).parent))
from common import RAW_DIR, PROJECTS_FILE, normalize, urls_missing, repo_overrides, package_repo  # noqa: E402

# refuse to run a query whose dry-run estimate is above this (GB); override with SPHINX_MAX_GB
MAX_GB = float(os.environ.get("SPHINX_MAX_GB", "100"))
GITHUB_BATCH = 50
# GitHub's guidance for staying clear of its secondary rate limits: one request at a time, spaced
# out, and when it says to wait, wait (here up to GITHUB_MAX_WAIT before giving up)
GITHUB_PAUSE = 1.0
GITHUB_MAX_WAIT = 15 * 60
# the repo whose issue/PR history is charted on /sphinx
HISTORY_REPO = ("sphinx-doc", "sphinx")

METADATA_SQL = """
SELECT
  LOWER(REGEXP_REPLACE(name, r'[-_.]+', '-')) AS project,
  ARRAY_AGG(STRUCT(name, version, summary, keywords, classifiers, home_page, project_urls,
                   license, license_expression, requires_dist, upload_time)
            ORDER BY upload_time DESC LIMIT 1)[OFFSET(0)] AS latest,
  MIN(upload_time) AS first_upload,
  COUNT(DISTINCT version) AS release_count,
  -- every file's version and upload time, reduced to each version's first upload for the
  -- package page timeline; the same columns as above, so no extra bytes scanned
  ARRAY_AGG(STRUCT(version, upload_time)) AS uploads
FROM `bigquery-public-data.pypi.distribution_metadata`
GROUP BY project
-- any release with a Sphinx classifier, or listed in projects.yaml extra
HAVING LOGICAL_OR(ARRAY_TO_STRING(classifiers, '|') LIKE '%Framework :: Sphinx%')
    OR project IN UNNEST(@extra)
"""

# OpenSSF Scorecard's weekly scan of ~1M repos (mostly GitHub), latest result per repo. Only the
# check names, scores and reasons are read: BigQuery bills by the (nested) columns selected,
# and each check's long `details` would be most of the bytes.
SCORECARD_SQL = """
SELECT LOWER(repo.name) AS repo, date, score,
  ARRAY(SELECT AS STRUCT c.name, c.score, c.reason FROM UNNEST(checks) AS c) AS checks
FROM `openssf.scorecardcron.scorecard-v2_latest`
WHERE LOWER(repo.name) IN UNNEST(@repos)
"""
# a new table to this pipeline: its own small cap, and over it (or on any error) the step is
# skipped rather than failing the run
SCORECARD_MAX_GB = float(os.environ.get("SPHINX_SCORECARD_MAX_GB", "10"))

# public, read-only demo endpoint behind clickpy.clickhouse.com
CLICKHOUSE_URL = "https://sql-clickhouse.clickhouse.com/?user=demo"
# the last 52 full weeks, leaving out the current partial one so the charts show the trend
# without a dip; last30 is the same 30 days through yesterday that the score uses. One row
# per project with its weeks as an array: the demo user returns at most 10k rows.
DOWNLOADS_SQL = """
SELECT project,
  groupArrayIf((week, downloads), week < toString(toStartOfWeek(today()))) AS weeks,
  sum(last30) AS last30
FROM (
  SELECT project, toString(toStartOfWeek(date)) AS week,
    sum(count) AS downloads,
    sumIf(count, date >= today() - 30) AS last30
  FROM pypi.pypi_downloads_per_day
  WHERE date >= toStartOfWeek(today()) - 52 * 7 AND date <= today() - 1
    AND project IN ({projects})
  GROUP BY project, week
)
GROUP BY project
FORMAT JSONEachRow
"""


def run_query(client, sql, params, dry_run, max_gb=None):
    from google.cloud import bigquery

    config = bigquery.QueryJobConfig(query_parameters=params, dry_run=True, use_query_cache=False)
    estimate = client.query(sql, job_config=config).total_bytes_processed
    gb = estimate / 1e9
    print(f"  estimate: {gb:,.1f} GB (upper bound; clustering can cut the billed amount)")
    if dry_run:
        return None
    limit = MAX_GB if max_gb is None else max_gb
    if gb > limit:
        sys.exit(f"  refusing: estimate is over {limit:g} GB")

    config = bigquery.QueryJobConfig(query_parameters=params,
                                     maximum_bytes_billed=int(limit * 1e9))
    job = client.query(sql, job_config=config)
    rows = [dict(row) for row in job.result()]
    print(f"  billed: {(job.total_bytes_billed or 0) / 1e9:,.1f} GB, {len(rows)} rows")
    return rows


# TEMPORARY: free checks of cheaper ways to get Scorecard results, printed each run, since the
# _latest query above estimates ~230 GB. Table metadata reads and dry runs cost nothing.
SCORECARD_TABLES = ["openssf.scorecardcron.scorecard-v2_latest", "openssf.scorecardcron.scorecard-v2"]
SCORECARD_PROBES = {
    "latest, overall score only": """
        SELECT LOWER(repo.name) AS repo, date, score FROM `openssf.scorecardcron.scorecard-v2_latest`
        WHERE LOWER(repo.name) IN UNNEST(@repos)""",
    "history table, last 8 days, with checks": """
        SELECT LOWER(repo.name) AS repo, date, score,
          ARRAY(SELECT AS STRUCT c.name, c.score, c.reason FROM UNNEST(checks) AS c) AS checks
        FROM `openssf.scorecardcron.scorecard-v2`
        WHERE date >= DATE_SUB(CURRENT_DATE(), INTERVAL 8 DAY) AND LOWER(repo.name) IN UNNEST(@repos)""",
    "history table, last 8 days, overall score only": """
        SELECT LOWER(repo.name) AS repo, date, score FROM `openssf.scorecardcron.scorecard-v2`
        WHERE date >= DATE_SUB(CURRENT_DATE(), INTERVAL 8 DAY) AND LOWER(repo.name) IN UNNEST(@repos)""",
    "history table, last 8 days, check names and scores (no reasons)": """
        SELECT LOWER(repo.name) AS repo, date, score,
          ARRAY(SELECT AS STRUCT c.name, c.score FROM UNNEST(checks) AS c) AS checks
        FROM `openssf.scorecardcron.scorecard-v2`
        WHERE date >= DATE_SUB(CURRENT_DATE(), INTERVAL 8 DAY) AND LOWER(repo.name) IN UNNEST(@repos)""",
}


def probe_scorecard(client):
    """Print what each Scorecard table is (view or table, size, partitioning) and each probe
    query's estimated bytes, without running anything."""
    from google.cloud import bigquery

    print("scorecard probe (free: metadata and dry runs only)")
    for name in SCORECARD_TABLES:
        try:
            t = client.get_table(name)
            print(f"  {name}: {t.table_type}, {(t.num_bytes or 0) / 1e9:,.1f} GB, "
                  f"partitioned by {t.time_partitioning.field if t.time_partitioning else None} "
                  f"({t.time_partitioning.type_ if t.time_partitioning else '-'}), clustered by {t.clustering_fields}")
            if t.table_type == "VIEW":
                print(f"    view: {' '.join((t.view_query or '').split())[:300]}")
        except Exception as error:  # noqa: BLE001 - diagnostics only
            print(f"  {name}: {error}")
    params = [bigquery.ArrayQueryParameter("repos", "STRING", ["github.com/pradyunsg/furo"])]
    for label, sql in SCORECARD_PROBES.items():
        try:
            config = bigquery.QueryJobConfig(query_parameters=params, dry_run=True, use_query_cache=False)
            gb = client.query(sql, job_config=config).total_bytes_processed / 1e9
            print(f"  {label}: {gb:,.1f} GB")
        except Exception as error:  # noqa: BLE001 - diagnostics only
            print(f"  {label}: failed: {str(error)[:200]}")


def fetch_scorecard(client, repos, dry_run):
    """OpenSSF Scorecard results for the packages' repositories ("github.com/owner/name"), as
    {repo: {"date", "score", "checks": [{"name", "score", "reason"}]}}; None if skipped."""
    from google.cloud import bigquery

    print("scorecard query")
    params = [bigquery.ArrayQueryParameter("repos", "STRING", sorted(repos))]
    try:
        rows = run_query(client, SCORECARD_SQL, params, dry_run, max_gb=SCORECARD_MAX_GB)
    except (SystemExit, Exception) as error:  # noqa: BLE001 - optional data; never fail the run
        print(f"  scorecard skipped: {error}")
        return None
    if rows is None:
        return None
    out = {row["repo"]: {"date": str(row["date"]), "score": row["score"],
                         "checks": [dict(c) for c in row["checks"]]} for row in rows}
    print(f"  scorecard: {len(out)} of {len(repos)} repositories scanned")
    return out


def fetch_metadata(client, extra, dry_run):
    from google.cloud import bigquery

    print("metadata query")
    params = [bigquery.ArrayQueryParameter("extra", "STRING", sorted(extra))]
    rows = run_query(client, METADATA_SQL, params, dry_run)
    if rows is None:
        return None
    for row in rows:
        latest = dict(row.pop("latest"))
        latest["upload_time"] = latest["upload_time"].isoformat()
        row.update(latest)
        row["first_upload"] = row["first_upload"].isoformat()
        row["releases"] = release_dates(row.pop("uploads"))
    return sorted(rows, key=lambda r: r["project"])


def release_dates(uploads):
    """[[date, version], ...] oldest first: each version's first upload day."""
    first = {}
    for u in uploads:
        day = u["upload_time"].date().isoformat()
        if u["version"] not in first or day < first[u["version"]]:
            first[u["version"]] = day
    return sorted([day, version] for version, day in first.items())


def drop_deleted(metadata):
    """Drop projects no longer on PyPI: BigQuery keeps metadata for deleted projects.
    One request for PyPI's full project index (~50 MB); on failure, keep everything."""
    try:
        resp = requests.get("https://pypi.org/simple/", timeout=300,
                            headers={"Accept": "application/vnd.pypi.simple.v1+json"})
        resp.raise_for_status()
        live = {normalize(p["name"]) for p in resp.json()["projects"]}
    except (requests.RequestException, ValueError, KeyError) as error:
        print(f"PyPI project index unavailable, keeping all projects: {error}")
        return metadata
    kept = [row for row in metadata if normalize(row["project"]) in live]
    print(f"deleted from PyPI: {len(metadata) - len(kept)} projects dropped")
    return kept


# live projects get a few dozen downloads a month from mirrors and bots even if nobody
# uses them; projects whose files were all deleted get a handful
EMPTY_MAX_DOWNLOADS = 20


def drop_empty(metadata, downloads):
    """Drop projects that are still on PyPI but have no releases left (every file deleted):
    the JSON API 404s for them. Only near-zero-download projects are checked."""
    kept = []
    for row in metadata:
        project = normalize(row["project"])
        if downloads.get(project, 0) < EMPTY_MAX_DOWNLOADS:
            try:
                resp = requests.get(f"https://pypi.org/pypi/{project}/json", timeout=30)
                if resp.status_code == 404:
                    print(f"  no releases on PyPI, dropped: {project}")
                    continue
            except requests.RequestException as error:
                print(f"  {project}: {error}")
        kept.append(row)
    return kept


def repair_project_urls(metadata):
    """Fill in label-only project_urls (see common.urls_missing) from PyPI's JSON API,
    for the same release. Rows that can't be fetched are left as they are."""
    broken = [row for row in metadata if urls_missing(row)]
    print(f"project_urls repair: {len(broken)} rows")
    fixed = 0
    for row in broken:
        url = f"https://pypi.org/pypi/{row['project']}/{row['version']}/json"
        try:
            resp = requests.get(url, timeout=30)
            resp.raise_for_status()
            urls = resp.json()["info"].get("project_urls") or {}
        except (requests.RequestException, ValueError, KeyError) as error:
            print(f"  {row['project']}: {error}")
            continue
        if urls:
            row["project_urls"] = [f"{label}, {link}" for label, link in urls.items()]
            fixed += 1
    print(f"  repaired {fixed}")
    return metadata


def fetch_downloads(projects):
    """Per project, from ClickHouse's PyPI mirror: downloads over the last 30 days, and
    {"start": first week, "counts": {project: [downloads per week]}} for the last year."""
    print(f"downloads query: {len(projects)} projects")
    # names are PEP 503-normalized, so this is safe to inline as string literals
    bad = [p for p in projects if not re.fullmatch(r"[a-z0-9-]+", p)]
    if bad:
        raise SystemExit(f"unexpected project names: {bad[:5]}")
    sql = DOWNLOADS_SQL.format(projects=",".join(f"'{p}'" for p in sorted(projects)))
    resp = requests.post(CLICKHOUSE_URL, data=sql.encode(), timeout=120)
    resp.raise_for_status()
    rows = [json.loads(line) for line in resp.text.splitlines() if line]
    print(f"  {len(rows)} rows")
    totals = {row["project"]: int(row["last30"]) for row in rows}
    weeks = {row["project"]: {week: int(n) for week, n in row["weeks"]} for row in rows}
    if not any(weeks.values()):
        return totals, {"start": None, "counts": {}}
    # weeks without downloads are missing
    first = min(date.fromisoformat(w) for p in weeks.values() for w in p)
    last = max(date.fromisoformat(w) for p in weeks.values() for w in p)
    span = [(first + timedelta(weeks=i)).isoformat() for i in range((last - first).days // 7 + 1)]
    counts = {p: [w.get(week, 0) for week in span] for p, w in weeks.items()}
    return totals, {"start": first.isoformat(), "counts": counts}


def github_wait(resp, attempt):
    """Seconds to wait before retrying a failed GitHub request, from what GitHub said."""
    if resp.headers.get("retry-after"):
        return int(resp.headers["retry-after"])
    if resp.headers.get("x-ratelimit-remaining") == "0" and resp.headers.get("x-ratelimit-reset"):
        return max(0, int(resp.headers["x-ratelimit-reset"]) - int(time.time())) + 5
    if resp.status_code in (403, 429):  # a secondary limit without a header: at least a minute
        return 60 * (attempt + 1)
    return 5 * (attempt + 1)  # a server error


def github_graphql(query, variables=None):
    """One GraphQL request, retried as GitHub asks. Returns the body; raises if GitHub keeps
    refusing. A primary rate limit can also come back as a 200 with a RATE_LIMITED error."""
    headers = {"Authorization": f"bearer {os.environ['GITHUB_TOKEN']}"}
    for attempt in range(5):
        time.sleep(GITHUB_PAUSE)
        resp = requests.post("https://api.github.com/graphql", json={"query": query, "variables": variables or {}},
                             headers=headers, timeout=60)
        limited = resp.status_code == 200 and any(
            e.get("type") == "RATE_LIMITED" for e in resp.json().get("errors") or [])
        if resp.status_code == 200 and not limited:
            return resp.json()
        wait = github_wait(resp, attempt)
        print(f"  GitHub {resp.status_code}: {resp.text[:300]!r}; "
              f"remaining={resp.headers.get('x-ratelimit-remaining')}, waiting {wait}s")
        if wait > GITHUB_MAX_WAIT:
            break
        time.sleep(wait)
    resp.raise_for_status()
    raise SystemExit("GitHub kept rate limiting; giving up")


def fetch_github(repos):
    """Stars, forks, open issues/PRs, archived, last push, and topics for each "owner/name".
    Repos GitHub reports as NOT_FOUND (deleted, or private) are recorded as {"gone": true}."""
    token = os.environ.get("GITHUB_TOKEN")
    if not token:
        print("GITHUB_TOKEN not set; skipping GitHub data")
        return {}
    repos = sorted(repos)
    print(f"github: {len(repos)} repos")
    results = query_github(repos)
    print(f"  not found: {sum(1 for r in results.values() if r.get('gone'))}")
    return results


def query_github(repos):
    """Batched GraphQL lookups. A repo GitHub can't resolve comes back null with a
    NOT_FOUND error naming its alias; any other failure leaves the repo out."""
    results = {}
    for start in range(0, len(repos), GITHUB_BATCH):
        batch = repos[start:start + GITHUB_BATCH]
        fields = []
        for i, repo in enumerate(batch):
            owner, name = repo.split("/")
            fields.append(
                f'r{i}: repository(owner: {json.dumps(owner)}, name: {json.dumps(name)}) '
                '{ nameWithOwner stargazerCount isArchived pushedAt forkCount '
                'issues(states: OPEN) { totalCount } pullRequests(states: OPEN) { totalCount } '
                'repositoryTopics(first: 20) { nodes { topic { name } } } }'
            )
        # rateLimit: what the batch cost and what's left, logged at the end
        query = "query {\n" + "\n".join(fields) + "\nrateLimit { cost remaining resetAt }\n}"
        body = github_graphql(query)
        budget = (body.get("data") or {}).get("rateLimit")
        data = body.get("data") or {}
        not_found = {err["path"][0] for err in body.get("errors") or []
                     if err.get("type") == "NOT_FOUND" and err.get("path")}
        for i, repo in enumerate(batch):
            node = data.get(f"r{i}")
            if not node:
                if f"r{i}" in not_found:
                    results[repo.lower()] = {"gone": True}
                continue
            results[repo.lower()] = {
                "stars": node["stargazerCount"],
                "forks": node["forkCount"],
                "open_issues": node["issues"]["totalCount"],
                "open_prs": node["pullRequests"]["totalCount"],
                "archived": node["isArchived"],
                "pushed_at": node["pushedAt"],
                "topics": [n["topic"]["name"] for n in node["repositoryTopics"]["nodes"]],
                # GitHub follows renames and moves; build.py flags ones that look like a different project
                **({"renamed_to": node["nameWithOwner"]} if node["nameWithOwner"].lower() != repo.lower() else {}),
            }
    if budget:
        print(f"  GitHub budget: {budget['remaining']} points left (resets {budget['resetAt']})")
    return results


# issues updated since $since (all of them when null); PRs newest-updated first, since they have
# no `since` filter: the caller stops paging once they're older than the last fetch
HISTORY_QUERY = """
query($owner: String!, $name: String!, $issues: String, $prs: String, $getIssues: Boolean!, $getPrs: Boolean!,
      $since: DateTime) {
  repository(owner: $owner, name: $name) {
    issues(first: 100, after: $issues, filterBy: {since: $since}) @include(if: $getIssues) {
      pageInfo { hasNextPage endCursor }
      nodes { number createdAt closedAt }
    }
    pullRequests(first: 100, after: $prs, orderBy: {field: UPDATED_AT, direction: DESC}) @include(if: $getPrs) {
      pageInfo { hasNextPage endCursor }
      nodes { number createdAt closedAt updatedAt }
    }
  }
  rateLimit { cost remaining resetAt }
}
"""
# overlap with the previous fetch, so nothing updated while it ran is missed
HISTORY_OVERLAP = timedelta(days=1)


def fetch_history(previous=None):
    """Created/closed dates (YYYY-MM-DD; closed is null while open) of every issue and PR in
    HISTORY_REPO, by number. ~14k items: with `previous` (the last run's history.json, kept by
    the workflow's cache), only what changed since then is fetched, a few requests instead of
    ~140; without it, everything."""
    token = os.environ.get("GITHUB_TOKEN")
    if not token:
        print("GITHUB_TOKEN not set; skipping issue/PR history")
        return None

    owner, name = HISTORY_REPO
    started = datetime.now(timezone.utc)
    usable = (previous and previous.get("repo") == f"{owner}/{name}" and previous.get("fetched_at")
              and isinstance(previous.get("issues"), dict))
    out = {"repo": f"{owner}/{name}", "fetched_at": started.isoformat(timespec="seconds"),
           "issues": dict(previous["issues"]) if usable else {}, "prs": dict(previous["prs"]) if usable else {}}
    since = datetime.fromisoformat(previous["fetched_at"]) - HISTORY_OVERLAP if usable else None
    print(f"history: {'updates since ' + since.date().isoformat() if since else 'full fetch'}")

    cursors = {"issues": None, "prs": None}
    more = {"issues": True, "prs": True}
    pages, changed, budget = 0, 0, None
    while any(more.values()):
        variables = {"owner": owner, "name": name, "issues": cursors["issues"], "prs": cursors["prs"],
                     "getIssues": more["issues"], "getPrs": more["prs"],
                     "since": since.isoformat() if since else None}
        body = github_graphql(HISTORY_QUERY, variables)
        if body.get("errors"):
            raise SystemExit(f"GitHub history query failed: {body['errors']}")
        repo = body["data"]["repository"]
        budget = body["data"].get("rateLimit") or budget
        for key, field in (("issues", "issues"), ("prs", "pullRequests")):
            conn = repo.get(field)
            if not conn:
                continue
            for n in conn["nodes"]:
                out[key][str(n["number"])] = [n["createdAt"][:10], n["closedAt"] and n["closedAt"][:10]]
                changed += 1
            cursors[key] = conn["pageInfo"]["endCursor"]
            more[key] = conn["pageInfo"]["hasNextPage"]
            # PRs come newest-updated first: past the last fetch, the rest are unchanged
            if key == "prs" and since and conn["nodes"] \
                    and datetime.fromisoformat(conn["nodes"][-1]["updatedAt"].replace("Z", "+00:00")) < since:
                more[key] = False
        pages += 1
    print(f"  {len(out['issues'])} issues, {len(out['prs'])} PRs ({changed} fetched in {pages} requests)")
    if budget:
        print(f"  GitHub budget: {budget['remaining']} points left (resets {budget['resetAt']})")
    return out


def write(name, data):
    RAW_DIR.mkdir(parents=True, exist_ok=True)
    with open(RAW_DIR / name, "w") as f:
        json.dump(data, f, indent=1, sort_keys=True)
        f.write("\n")


def fetch_sphinx_deps():
    """Everything `pip install sphinx` installs, resolved by pip itself (a dry run: nothing is
    installed), with the dependencies each package declares, for the /sphinx/dependencies graph.
    Resolved for this machine's platform and Python, so platform-only dependencies are listed
    as skipped instead."""
    print("sphinx dependency report")
    with tempfile.TemporaryDirectory() as tmp:
        report = Path(tmp) / "report.json"
        subprocess.run([sys.executable, "-m", "pip", "install", "--dry-run", "--ignore-installed",
                        "--quiet", "--disable-pip-version-check", "--report", str(report), "sphinx"],
                       check=True)
        return sphinx_deps(json.loads(report.read_text()))


def sphinx_deps(report):
    """pip's install report, reduced to each package's version and the installed packages it
    requires. Optional (extra) requirements are left out; other requirements that weren't
    installed (their marker excludes this platform) are kept as `skipped`."""
    installed = {normalize(i["metadata"]["name"]): i["metadata"] for i in report["install"]}
    packages = []
    for slug, meta in installed.items():
        requires, skipped = [], []
        for req in meta.get("requires_dist") or []:
            name, _, marker = req.partition(";")
            if re.search(r"\bextra\s*==", marker):
                continue
            dep = normalize(re.match(r"\s*([A-Za-z0-9][A-Za-z0-9._-]*)", name).group(1))
            (requires if dep in installed else skipped).append(dep)
        packages.append({"name": meta["name"], "slug": slug, "version": meta["version"],
                         "requires": sorted(set(requires)), "skipped": sorted(set(skipped)),
                         # build.py's fallback for a dependency missing from metadata.json
                         "summary": meta.get("summary"), "project_urls": meta.get("project_url") or [],
                         "home_page": meta.get("home_page"), "classifiers": meta.get("classifier") or [],
                         "license": meta.get("license_expression") or meta.get("license")})
    env = report.get("environment", {})
    return {"python": env.get("python_version"), "platform": env.get("sys_platform"),
            "packages": sorted(packages, key=lambda p: p["slug"])}


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--dry-run", action="store_true", help="estimate BigQuery bytes and exit")
    parser.add_argument("--skip-bigquery", action="store_true",
                        help="reuse raw/metadata.json; refresh downloads and GitHub only")
    args = parser.parse_args()

    with open(PROJECTS_FILE) as f:
        config = yaml.safe_load(f)
    extra = {normalize(p) for p in config.get("extra", [])}
    # Sphinx's own dependencies (docutils, Jinja2, ...) get pages too: fetch their metadata,
    # downloads and GitHub data along with the ecosystem's
    deps = fetch_sphinx_deps()
    write("sphinx_deps.json", deps)
    dep_slugs = {p["slug"] for p in deps["packages"]} - {"sphinx"}
    extra |= dep_slugs

    if args.skip_bigquery:
        metadata = json.loads((RAW_DIR / "metadata.json").read_text())
    else:
        from google.cloud import bigquery

        client = bigquery.Client(project=os.environ.get("GCP_PROJECT"))
        metadata = fetch_metadata(client, extra, args.dry_run)
        # save before the next query, so a refused/failed query doesn't waste this one
        if metadata is not None:
            write("metadata.json", metadata)
        if args.dry_run:
            # the estimate doesn't depend on which repos are asked for
            fetch_scorecard(client, [], True)
            probe_scorecard(client)
            return

    metadata = drop_deleted(metadata)
    downloads, weekly = fetch_downloads(sorted({normalize(r["project"]) for r in metadata} | dep_slugs))
    write("downloads.json", downloads)
    write("downloads_weekly.json", weekly)
    metadata = repair_project_urls(drop_empty(metadata, downloads))
    write("metadata.json", metadata)

    overrides = repo_overrides(config)
    dep_rows = [{"project": p["slug"], "project_urls": p["project_urls"], "home_page": p["home_page"]}
                for p in deps["packages"] if p["slug"] in dep_slugs]
    repos = {repo for row in metadata + dep_rows if (repo := package_repo(row, overrides))}
    # BigQuery before the GitHub calls, so a GitHub failure doesn't take this down with it
    if not args.skip_bigquery:
        scorecard = fetch_scorecard(client, {f"github.com/{repo}" for repo in repos}, False)
        if scorecard is not None:
            write("scorecard.json", scorecard)
        probe_scorecard(client)
    else:
        # dry runs and table metadata cost nothing, so the probe runs on reruns too
        from google.cloud import bigquery

        probe_scorecard(bigquery.Client(project=os.environ.get("GCP_PROJECT")))
    write("github.json", fetch_github(repos))
    previous = RAW_DIR / "history.json"
    history = fetch_history(json.loads(previous.read_text()) if previous.exists() else None)
    if history is not None:
        write("history.json", history)
    write("fetched.json", {"fetched_at": datetime.now(timezone.utc).isoformat(timespec="seconds")})


if __name__ == "__main__":
    main()
