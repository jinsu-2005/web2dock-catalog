# Web2Dock Master Catalog

External JSON catalog feed and live web directory for [Web2Dock](https://github.com/jinsu-2005/Web2Dock).

## Live Website & App Integration

- **Catalog Website:** https://jinsu-2005.github.io/web2dock-catalog/
- **Raw Catalog Feed URL:**
  ```text
  https://raw.githubusercontent.com/jinsu-2005/web2dock-catalog/main/catalog.json
  ```
- **GitHub Pages JSON Feed:**
  ```text
  https://jinsu-2005.github.io/web2dock-catalog/catalog.json
  ```
- **One-Tap Install Link (Android with Web2Dock installed):**
  ```text
  web2dock://catalog?url=https%3A%2F%2Fraw.githubusercontent.com%2Fjinsu-2005%2Fweb2dock-catalog%2Fmain%2Fcatalog.json
  ```

Open **Web2Dock → Catalog → Sources → Add URL**, paste either the GitHub URL (`https://github.com/jinsu-2005/web2dock-catalog/blob/main/catalog.json`) or the Raw URL above, and tap **Add Catalog**.

## Welcome Contributors!

Anyone can help keep this catalog accurate and up to date:
- Use the **Build Entry JSON** modal on the [catalog website](https://jinsu-2005.github.io/web2dock-catalog/#contribute).
- [Submit a new site](https://github.com/jinsu-2005/web2dock-catalog/issues/new?template=submit-site.yml) or [report a broken link](https://github.com/jinsu-2005/web2dock-catalog/issues/new?template=report-broken-link.yml).
- Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a Pull Request.

## Repository Structure

```text
.
├── catalog.json                  # Master catalog data (Schema v2)
├── site/                         # Static website deployed to GitHub Pages
│   ├── index.html
│   ├── styles.css
│   ├── app.js
│   ├── 404.html
│   └── assets/
├── scripts/
│   ├── validate.py               # Schema v2 validator (used in CI)
│   └── check_links.py            # Non-blocking link health reporter
└── .github/
    ├── ISSUE_TEMPLATE/           # Submit-site & broken-link forms
    ├── PULL_REQUEST_TEMPLATE.md
    └── workflows/
        ├── validate-catalog.yml  # PR & push validation + summary
        ├── deploy-pages.yml      # GitHub Pages auto-deployment
        └── link-health.yml       # Weekly mirror health report
```

## Catalog Structure (Schema v2)

```json
{
  "schemaVersion": 2,
  "name": "Web2Dock Master Catalog",
  "author": "jinsu-2005",
  "homepage": "https://github.com/jinsu-2005/web2dock-catalog",
  "updatedAt": "2026-12-22",
  "categories": [
    {
      "id": "anime",
      "title": "Featured Anime",
      "emoji": "🎌",
      "sortOrder": 0
    }
  ],
  "apps": [
    {
      "id": "unique_site_id",
      "primaryUrl": "https://example.com/",
      "mirrors": ["https://mirror.example.org/"],
      "name": "Display Name",
      "scheduleUrl": "https://example.com/schedule",
      "categoryId": "anime",
      "badges": ["Featured", "HD"],
      "priority": 100,
      "isFeatured": true
    }
  ]
}
```

### Categories

| `sortOrder` | `id` | Emoji | `title` |
| ---: | :--- | :---: | :--- |
| 0 | `anime` | 🎌 | Featured Anime |
| 1 | `webstream_finders` | 🔎 | Webstream Finders |
| 2 | `indian_anime` | 🇮🇳 | Indian Anime & Dubs |
| 3 | `english_movies` | 🎬 | English Movies & TV Shows |
| 4 | `tamil_movies` | 🎥 | Tamil Movies |
| 5 | `k_dramas` | 🇰🇷 | K-Dramas |
| 6 | `japanese_movies` | 🗾 | Japanese Movies |
| 7 | `manga` | 📖 | Manga |
| 8 | `light_novels` | 📚 | Light Novels |
