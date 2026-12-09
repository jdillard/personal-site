#!/usr/bin/env python3
"""Inventory the public URLs of a built site, to catch breakage when switching generators.

Pages are listed in the form Netlify serves them without the extension
(`blog/foo.html` -> `/blog/foo`, `sphinx/index.html` -> `/sphinx`), so Jekyll's
`foo.html` and a generator's `foo/index.html` compare equal. Build internals
(`assets/dist`, `assets/js`, `assets/css`) are skipped; other files (images, JSON,
GPX, feeds) are kept since they may be linked from outside. `_redirects` rules
are listed too.

    # write the baseline from a fresh build
    bundle exec jekyll build --source source -d /tmp/site
    python3 tools/migration/url_inventory.py /tmp/site > tools/migration/url-baseline.txt

    # compare another build against it; exits 1 if anything in the baseline is gone
    python3 tools/migration/url_inventory.py /path/to/new/dist --check tools/migration/url-baseline.txt
"""

import argparse
import sys
from pathlib import Path

SKIP_DIRS = ("assets/dist/", "assets/js/", "assets/css/")
SKIP_FILES = {"_redirects", "_headers"}


def page_url(rel: str) -> str:
    path = rel[: -len(".html")]
    if path == "index":
        return "/"
    if path.endswith("/index"):
        path = path[: -len("/index")]
    return "/" + path


def inventory(site: Path) -> list[str]:
    entries = []
    for f in site.rglob("*"):
        if not f.is_file():
            continue
        rel = f.relative_to(site).as_posix()
        if rel in SKIP_FILES or rel.startswith(SKIP_DIRS):
            continue
        if rel.endswith(".html"):
            entries.append(f"page {page_url(rel)}")
        else:
            entries.append(f"file /{rel}")

    redirects = site / "_redirects"
    if redirects.exists():
        for line in redirects.read_text().splitlines():
            parts = line.split()
            if not parts or parts[0].startswith("#"):
                continue
            entries.append("redirect " + " ".join(parts))

    return sorted(set(entries))


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("site", type=Path, help="built site directory")
    parser.add_argument("--check", type=Path, metavar="BASELINE", help="compare against a baseline file")
    args = parser.parse_args()

    if not args.site.is_dir():
        parser.error(f"{args.site} is not a directory")

    current = inventory(args.site)
    if not args.check:
        print("\n".join(current))
        return 0

    baseline = {l for l in args.check.read_text().splitlines() if l.strip()}
    now = set(current)
    missing, added = sorted(baseline - now), sorted(now - baseline)
    for label, items in (("missing", missing), ("added", added)):
        if items:
            print(f"{label} ({len(items)}):")
            print("\n".join(f"  {i}" for i in items))
    print(f"{len(missing)} missing, {len(added)} added, {len(baseline & now)} unchanged")
    return 1 if missing else 0


if __name__ == "__main__":
    sys.exit(main())
