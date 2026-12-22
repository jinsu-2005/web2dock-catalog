#!/usr/bin/env python3
"""Non-blocking link health reporter for catalog.json primary URLs."""

import concurrent.futures
import json
import os
import sys
import urllib.error
import urllib.request
from pathlib import Path

TIMEOUT_SECONDS = 10
MAX_WORKERS = 12
WAF_CODES = {401, 403, 406, 429, 503}


def probe(app: dict) -> tuple[str, str, str, str]:
    aid = str(app.get("id", ""))
    name = str(app.get("name", aid))
    url = str(app.get("primaryUrl", ""))
    headers = {
        "User-Agent": (
            "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 "
            "(KHTML, like Gecko) Chrome/126.0 Mobile Safari/537.36"
        )
    }
    req = urllib.request.Request(url, headers=headers, method="HEAD")
    try:
        with urllib.request.urlopen(req, timeout=TIMEOUT_SECONDS) as resp:
            return ("OK", f"{resp.status}", name, url)
    except urllib.error.HTTPError as err:
        if err.code in WAF_CODES:
            return ("WAF", f"HTTP {err.code}", name, url)
        if err.code == 405:
            req_get = urllib.request.Request(url, headers=headers, method="GET")
            try:
                with urllib.request.urlopen(req_get, timeout=TIMEOUT_SECONDS) as resp:
                    return ("OK", f"{resp.status}", name, url)
            except urllib.error.HTTPError as err2:
                status = "WAF" if err2.code in WAF_CODES else "WARN"
                return (status, f"HTTP {err2.code}", name, url)
            except Exception as exc2:
                return ("DEAD", exc2.__class__.__name__, name, url)
        return ("WARN", f"HTTP {err.code}", name, url)
    except Exception as exc:
        return ("DEAD", exc.__class__.__name__, name, url)


def main() -> int:
    path = Path(sys.argv[1] if len(sys.argv) > 1 else "catalog.json")
    data = json.loads(path.read_text(encoding="utf-8"))
    apps = data.get("apps", [])

    with concurrent.futures.ThreadPoolExecutor(max_workers=MAX_WORKERS) as pool:
        results = list(pool.map(probe, apps))

    ok = [r for r in results if r[0] == "OK"]
    waf = [r for r in results if r[0] == "WAF"]
    issues = [r for r in results if r[0] in ("WARN", "DEAD")]

    print(f"Health summary: {len(ok)} OK, {len(waf)} WAF/protected, {len(issues)} warnings/unreachable")
    for status, detail, name, url in issues:
        print(f"  [{status}] {name} ({detail}) -> {url}")

    summary_path = os.environ.get("GITHUB_STEP_SUMMARY", "")
    if summary_path:
        lines = [
            "### Weekly Catalog Link Health Report",
            "",
            f"- **Reachable (OK):** {len(ok)}",
            f"- **Protected (WAF / 403 / 429 / 503):** {len(waf)}",
            f"- **Needs review (WARN / DEAD):** {len(issues)}",
            "",
        ]
        if issues:
            lines.extend(["| Status | Site | Detail | URL |", "| :--- | :--- | :--- | :--- |"])
            for status, detail, name, url in issues:
                lines.append(f"| {status} | {name} | `{detail}` | {url} |")
        with open(summary_path, "a", encoding="utf-8") as fh:
            fh.write("\n".join(lines) + "\n")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
