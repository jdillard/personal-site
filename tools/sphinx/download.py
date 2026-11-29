"""Download raw data for the /sphinx explorer.

Two BigQuery queries against PyPI's public dataset (package metadata, 30-day
downloads) plus batched GitHub GraphQL lookups (stars, activity). Writes JSON to
tools/sphinx/raw/ for build.py, which runs offline.

Hits external services: BigQuery (needs GOOGLE_APPLICATION_CREDENTIALS or
another ADC login, and GCP_PROJECT) and GitHub (GITHUB_TOKEN, optional).

    python tools/sphinx/download.py --dry-run   # print bytes each query would scan
    python tools/sphinx/download.py
"""
import argparse
import json
import os
import sys
import time
from datetime import datetime, timezone
from pathlib import Path

import requests
import yaml

sys.path.insert(0, str(Path(__file__).parent))
from common import RAW_DIR, PROJECTS_FILE, normalize, github_repo  # noqa: E402

# refuse to run a query whose dry-run estimate is above this (GB); override with SPHINX_MAX_GB
MAX_GB = float(os.environ.get("SPHINX_MAX_GB", "200"))
GITHUB_BATCH = 50

METADATA_SQL = """
WITH releases AS (
  SELECT
    LOWER(REGEXP_REPLACE(name, r'[-_.]+', '-')) AS project,
    name, version, summary, keywords, classifiers, home_page, project_urls,
    requires_dist, requires_python, license, upload_time
  FROM `bigquery-public-data.pypi.distribution_metadata`
),
sphinx AS (
  SELECT DISTINCT project FROM releases
  WHERE EXISTS (SELECT 1 FROM UNNEST(classifiers) c WHERE STARTS_WITH(c, 'Framework :: Sphinx'))
  UNION DISTINCT
  SELECT project FROM UNNEST(@extra) AS project
)
SELECT
  project,
  ARRAY_AGG(STRUCT(name, version, summary, keywords, classifiers, home_page, project_urls,
                   requires_dist, requires_python, license, upload_time)
            ORDER BY upload_time DESC LIMIT 1)[OFFSET(0)] AS latest,
  MIN(upload_time) AS first_upload,
  COUNT(DISTINCT version) AS release_count
FROM releases
WHERE project IN (SELECT project FROM sphinx)
GROUP BY project
"""

DOWNLOADS_SQL = """
SELECT file.project AS project, COUNT(*) AS downloads
FROM `bigquery-public-data.pypi.file_downloads`
WHERE DATE(timestamp) BETWEEN DATE_SUB(CURRENT_DATE(), INTERVAL 30 DAY)
                          AND DATE_SUB(CURRENT_DATE(), INTERVAL 1 DAY)
  AND file.project IN UNNEST(@projects)
GROUP BY project
"""


def run_query(client, sql, params, dry_run):
    from google.cloud import bigquery

    config = bigquery.QueryJobConfig(query_parameters=params, dry_run=True, use_query_cache=False)
    estimate = client.query(sql, job_config=config).total_bytes_processed
    gb = estimate / 1e9
    print(f"  estimate: {gb:,.1f} GB (upper bound; clustering can cut the billed amount)")
    if dry_run:
        return None
    if gb > MAX_GB:
        sys.exit(f"  refusing: estimate is over SPHINX_MAX_GB={MAX_GB:g}")

    config = bigquery.QueryJobConfig(query_parameters=params,
                                     maximum_bytes_billed=int(MAX_GB * 1e9))
    job = client.query(sql, job_config=config)
    rows = [dict(row) for row in job.result()]
    print(f"  billed: {(job.total_bytes_billed or 0) / 1e9:,.1f} GB, {len(rows)} rows")
    return rows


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
    return sorted(rows, key=lambda r: r["project"])


def fetch_downloads(client, projects, dry_run):
    from google.cloud import bigquery

    print("downloads query")
    params = [bigquery.ArrayQueryParameter("projects", "STRING", sorted(projects))]
    rows = run_query(client, DOWNLOADS_SQL, params, dry_run)
    if rows is None:
        return None
    return {row["project"]: row["downloads"] for row in rows}


def fetch_github(repos):
    """Stars, archived, last push, and topics for each "owner/name"."""
    token = os.environ.get("GITHUB_TOKEN")
    if not token:
        print("GITHUB_TOKEN not set; skipping GitHub data")
        return {}

    repos = sorted(repos)
    results = {}
    print(f"github: {len(repos)} repos")
    for start in range(0, len(repos), GITHUB_BATCH):
        batch = repos[start:start + GITHUB_BATCH]
        fields = []
        for i, repo in enumerate(batch):
            owner, name = repo.split("/")
            fields.append(
                f'r{i}: repository(owner: {json.dumps(owner)}, name: {json.dumps(name)}) '
                '{ nameWithOwner stargazerCount isArchived pushedAt '
                'repositoryTopics(first: 20) { nodes { topic { name } } } }'
            )
        query = "query {\n" + "\n".join(fields) + "\n}"
        for attempt in range(3):
            resp = requests.post("https://api.github.com/graphql", json={"query": query},
                                 headers={"Authorization": f"bearer {token}"}, timeout=60)
            if resp.status_code == 200:
                break
            time.sleep(5 * (attempt + 1))
        resp.raise_for_status()
        # missing/renamed repos come back as null with an error entry; skip them
        data = resp.json().get("data") or {}
        for i, repo in enumerate(batch):
            node = data.get(f"r{i}")
            if not node:
                continue
            results[repo.lower()] = {
                "stars": node["stargazerCount"],
                "archived": node["isArchived"],
                "pushed_at": node["pushedAt"],
                "topics": [n["topic"]["name"] for n in node["repositoryTopics"]["nodes"]],
            }
    return results


def write(name, data):
    RAW_DIR.mkdir(parents=True, exist_ok=True)
    with open(RAW_DIR / name, "w") as f:
        json.dump(data, f, indent=1, sort_keys=True)
        f.write("\n")


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--dry-run", action="store_true", help="estimate BigQuery bytes and exit")
    parser.add_argument("--skip-bigquery", action="store_true",
                        help="reuse raw/metadata.json and raw/downloads.json, refresh GitHub only")
    args = parser.parse_args()

    with open(PROJECTS_FILE) as f:
        config = yaml.safe_load(f)
    extra = {normalize(p) for p in config.get("extra", [])}

    if args.skip_bigquery:
        metadata = json.loads((RAW_DIR / "metadata.json").read_text())
    else:
        from google.cloud import bigquery

        client = bigquery.Client(project=os.environ.get("GCP_PROJECT"))
        metadata = fetch_metadata(client, extra, args.dry_run)
        projects = [r["project"] for r in metadata] if metadata else sorted(extra)
        downloads = fetch_downloads(client, projects, args.dry_run)
        if args.dry_run:
            print("(scan size depends on the date range, not the package list, so this matches a real run)")
            return
        write("metadata.json", metadata)
        write("downloads.json", downloads)

    repos = {repo for row in metadata if (repo := github_repo(row))}
    write("github.json", fetch_github(repos))
    write("fetched.json", {"fetched_at": datetime.now(timezone.utc).isoformat(timespec="seconds")})


if __name__ == "__main__":
    main()
