# Web2Dock Catalog

Curated site directory and JSON feed for [Web2Dock](https://github.com/jinsu-2005/Web2Dock) on Android.

## Quick Links

- **Live Website:** [jinsu-2005.github.io/web2dock-catalog](https://jinsu-2005.github.io/web2dock-catalog/)
- **Add to App (Android):** `web2dock://catalog?url=https%3A%2F%2Fraw.githubusercontent.com%2Fjinsu-2005%2Fweb2dock-catalog%2Fmain%2Fcatalog.json`
- **Raw JSON Feed:** `https://raw.githubusercontent.com/jinsu-2005/web2dock-catalog/main/catalog.json`
- **Pages JSON Feed:** `https://jinsu-2005.github.io/web2dock-catalog/catalog.json`

## Add to Web2Dock

**One-tap (Android):** Open the [catalog website](https://jinsu-2005.github.io/web2dock-catalog/) and tap **Add to App**.

**Or manually:**
1. Open **Web2Dock** on Android.
2. Go to **Catalog → Sources → Add URL**.
3. Paste `https://raw.githubusercontent.com/jinsu-2005/web2dock-catalog/main/catalog.json`.
4. Tap **Add Catalog**.

## Contribute

- [Build Entry JSON](https://jinsu-2005.github.io/web2dock-catalog/#contribute) on the website
- [Submit a site](https://github.com/jinsu-2005/web2dock-catalog/issues/new?template=submit-site.yml)
- [Report a broken link](https://github.com/jinsu-2005/web2dock-catalog/issues/new?template=report-broken-link.yml)
- See [CONTRIBUTING.md](CONTRIBUTING.md) for PR rules

## Categories

| Order | `id` | Title |
| ---: | :--- | :--- |
| 0 | `anime` | 🎌 Featured Anime |
| 1 | `webstream_finders` | 🔎 Webstream Finders |
| 2 | `indian_anime` | 🇮🇳 Indian Anime & Dubs |
| 3 | `english_movies` | 🎬 English Movies & TV Shows |
| 4 | `tamil_movies` | 🎥 Tamil Movies |
| 5 | `k_dramas` | 🇰🇷 K-Dramas |
| 6 | `japanese_movies` | 🗾 Japanese Movies |
| 7 | `manga` | 📖 Manga |
| 8 | `light_novels` | 📚 Light Novels |

## Schema v2

```json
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
```

- `scheduleUrl` is optional.
- Higher `priority` appears first.
- CI validates `catalog.json` with [`scripts/validate.py`](scripts/validate.py) and deploys `site/` automatically on push to `main`.

## Files

- [`catalog.json`](catalog.json) — Master feed (Schema v2)
- [`site/`](site/) — GitHub Pages website
- [`scripts/validate.py`](scripts/validate.py) — Schema validator
- [`scripts/check_links.py`](scripts/check_links.py) — Weekly link health check
