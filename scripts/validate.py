#!/usr/bin/env python3
"""Validates catalog.json against the Web2Dock Catalog v2 specification."""

import argparse
import json
import os
import sys
from collections import Counter
from pathlib import Path
from urllib.parse import urlparse

MAX_BYTES = 2 * 1024 * 1024


def is_http_url(value: object) -> bool:
    if not isinstance(value, str) or not value.strip():
        return False
    parsed = urlparse(value.strip())
    return parsed.scheme in ("http", "https") and bool(parsed.netloc)


def write_summary(summary_path: str, lines: list[str]) -> None:
    if not summary_path:
        return
    try:
        with open(summary_path, "a", encoding="utf-8") as fh:
            fh.write("\n".join(lines) + "\n")
    except OSError:
        pass


def main() -> int:
    parser = argparse.ArgumentParser(description="Validate Web2Dock catalog.json.")
    parser.add_argument("path", nargs="?", default="catalog.json", help="Path to catalog JSON file.")
    parser.add_argument(
        "--summary",
        action="store_true",
        help="Append a Markdown validation summary to GITHUB_STEP_SUMMARY when set.",
    )
    args = parser.parse_args()

    path = Path(args.path)
    if not path.exists():
        print(f"ERROR: {path} not found.", file=sys.stderr)
        return 1

    raw_bytes = path.read_bytes()
    if len(raw_bytes) > MAX_BYTES:
        print(f"ERROR: {path} exceeds 2 MB limit ({len(raw_bytes)} bytes).", file=sys.stderr)
        return 1

    try:
        data = json.loads(raw_bytes.decode("utf-8"))
    except Exception as exc:
        print(f"ERROR: Invalid JSON in {path}: {exc}", file=sys.stderr)
        return 1

    if not isinstance(data, dict):
        print("ERROR: Root element must be a JSON object.", file=sys.stderr)
        return 1

    errors: list[str] = []

    categories = data.get("categories")
    if not isinstance(categories, list):
        errors.append('"categories" must be a list.')
        categories = []

    category_ids: set[str] = set()
    category_titles: dict[str, str] = {}
    for idx, cat in enumerate(categories):
        if not isinstance(cat, dict):
            errors.append(f"categories[{idx}] must be an object.")
            continue
        cid = str(cat.get("id", "")).strip()
        if not cid:
            errors.append(f"categories[{idx}] is missing a non-empty 'id'.")
        elif cid in category_ids:
            errors.append(f"Duplicate category id '{cid}'.")
        else:
            category_ids.add(cid)
            category_titles[cid] = str(cat.get("title", cid)).strip()

    apps = data.get("apps")
    if not isinstance(apps, list) or len(apps) == 0:
        errors.append('"apps" must be a non-empty list.')
        apps = []

    app_ids: set[str] = set()
    cat_counts: Counter[str] = Counter()
    mirror_total = 0

    for idx, app in enumerate(apps):
        if not isinstance(app, dict):
            errors.append(f"apps[{idx}] must be an object.")
            continue
        aid = str(app.get("id", "")).strip()
        if not aid:
            errors.append(f"apps[{idx}] is missing a non-empty 'id'.")
        elif aid in app_ids:
            errors.append(f"Duplicate app id '{aid}'.")
        else:
            app_ids.add(aid)

        if not str(app.get("name", "")).strip():
            errors.append(f"apps[{idx}] ('{aid}') is missing a non-empty 'name'.")

        if not is_http_url(app.get("primaryUrl")):
            errors.append(f"apps[{idx}] ('{aid}') has invalid primaryUrl: {app.get('primaryUrl')!r}")

        cat_id = str(app.get("categoryId", "")).strip()
        if category_ids and cat_id not in category_ids:
            errors.append(f"apps[{idx}] ('{aid}') references unknown categoryId '{cat_id}'.")
        else:
            cat_counts[cat_id] += 1

        mirrors = app.get("mirrors", [])
        if mirrors is not None:
            if not isinstance(mirrors, list):
                errors.append(f"apps[{idx}] ('{aid}') mirrors must be a list.")
            else:
                for m in mirrors:
                    if not is_http_url(m):
                        errors.append(f"apps[{idx}] ('{aid}') has invalid mirror URL: {m!r}")
                mirror_total += len(mirrors)

        badges = app.get("badges")
        if badges is not None and not (isinstance(badges, list) and all(isinstance(b, str) for b in badges)):
            errors.append(f"apps[{idx}] ('{aid}') badges must be a list of strings.")

        priority = app.get("priority")
        if priority is not None and (isinstance(priority, bool) or not isinstance(priority, int)):
            errors.append(f"apps[{idx}] ('{aid}') priority must be an integer.")

        is_featured = app.get("isFeatured")
        if is_featured is not None and not isinstance(is_featured, bool):
            errors.append(f"apps[{idx}] ('{aid}') isFeatured must be a boolean.")

        for opt_url_field in ("scheduleUrl", "faviconOverride"):
            val = app.get(opt_url_field)
            if val is not None and val != "" and not is_http_url(val):
                errors.append(f"apps[{idx}] ('{aid}') has invalid {opt_url_field}: {val!r}")

    if errors:
        print("Catalog validation FAILED:", file=sys.stderr)
        for err in errors:
            print(f"  - {err}", file=sys.stderr)
        if args.summary:
            write_summary(
                os.environ.get("GITHUB_STEP_SUMMARY", ""),
                ["### Catalog Validation Failed", "", *[f"- {e}" for e in errors]],
            )
        return 1

    print(
        f"OK: {path} valid ({len(categories)} categories, {len(apps)} apps, "
        f"{mirror_total} mirrors, {len(raw_bytes):,} bytes)."
    )

    if args.summary:
        lines = [
            "### Catalog Validation Passed",
            "",
            f"- **Categories:** {len(categories)}",
            f"- **Apps:** {len(apps)}",
            f"- **Mirrors:** {mirror_total}",
            f"- **File size:** {len(raw_bytes):,} bytes / {MAX_BYTES:,} bytes max",
            "",
            "| Category | Entries |",
            "| :--- | ---: |",
        ]
        for cat in sorted(categories, key=lambda c: c.get("sortOrder", 999)):
            cid = str(cat.get("id", ""))
            title = category_titles.get(cid, cid)
            lines.append(f"| {title} (`{cid}`) | {cat_counts[cid]} |")
        write_summary(os.environ.get("GITHUB_STEP_SUMMARY", ""), lines)

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
