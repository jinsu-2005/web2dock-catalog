# Contributing to Web2Dock Catalog

Welcome! Whether you are fixing a broken mirror, suggesting a new site, or improving the website, contributions of all sizes are welcome.

## Ways to Contribute

### 1. Suggest a site or mirror (no coding required)
- Use the **Build Entry JSON** tool on the [live catalog website](https://jinsu-2005.github.io/web2dock-catalog/#contribute), or
- Open a [Submit a Site issue](https://github.com/jinsu-2005/web2dock-catalog/issues/new?template=submit-site.yml).

### 2. Report a broken link
- Open a [Report Broken Link issue](https://github.com/jinsu-2005/web2dock-catalog/issues/new?template=report-broken-link.yml) with the entry ID and any working replacement or mirror URLs.

### 3. Open a Pull Request directly
1. Fork this repository and edit [`catalog.json`](catalog.json).
2. Add your entry under `"apps"` using the schema below.
3. Run the validator locally before pushing:
   ```bash
   python scripts/validate.py catalog.json
   ```
4. Commit your changes and open a Pull Request against `main`.

## Entry Checklist
- `id`: unique lowercase slug (`a-z`, `0-9`, `_`, `-`).
- `primaryUrl`: working `https://` (or `http://`) URL.
- `mirrors`: array of backup URLs (`[]` if none).
- `categoryId`: must match an existing ID in `categories`.
- `badges`: short, helpful tags (e.g., `["HD", "Sub/Dub", "Schedule"]`).
- `priority`: integer (`1`–`999`, higher sorts first within its category).
- `isFeatured`: `true` or `false`.
- Avoid duplicate sites or unsafe URL schemes.

## Example Entry

```json
{
  "id": "example_site",
  "primaryUrl": "https://example.com/",
  "mirrors": ["https://mirror.example.org/"],
  "name": "Example Site",
  "scheduleUrl": "https://example.com/schedule",
  "categoryId": "anime",
  "badges": ["HD", "Sub/Dub"],
  "priority": 50,
  "isFeatured": false
}
```

## Improving the Website
The public website lives in [`site/`](site/) and deploys automatically to GitHub Pages when changes merge to `main`. It uses plain HTML, CSS, and vanilla JavaScript with zero build dependencies.

## Automated Checks
Every Pull Request runs GitHub Actions to validate:
- JSON syntax, 2 MB size cap, and schema v2 rules
- Unique category and app IDs
- Valid `http://` or `https://` URLs across `primaryUrl`, `mirrors`, `scheduleUrl`, and `faviconOverride`
- Website JavaScript syntax and required assets
