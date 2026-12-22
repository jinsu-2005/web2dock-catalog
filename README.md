# Web2Dock Custom Catalog

External JSON catalog feed repository for [Web2Dock](https://github.com/jinsu-2005/Web2Dock).

## Integrate Into Web2Dock

- **Raw Catalog Feed URL:**
  ```text
  https://raw.githubusercontent.com/jinsu-2005/web2dock-catalog/main/catalog.json
  ```
- **One-Tap Install Link (Android with Web2Dock installed):**
  ```text
  web2dock://catalog?url=https%3A%2F%2Fraw.githubusercontent.com%2Fjinsu-2005%2Fweb2dock-catalog%2Fmain%2Fcatalog.json
  ```

Open **Web2Dock → Catalog → Sources → Add URL**, paste either the GitHub URL (`https://github.com/jinsu-2005/web2dock-catalog/blob/main/catalog.json`) or the Raw URL above, and tap **Add Catalog**.

## Editing `catalog.json`

Edit [`catalog.json`](catalog.json) directly in GitHub's web editor (or locally) and push to `main`. GitHub Actions automatically validates JSON syntax, duplicate IDs, categories, and URLs on every commit.

### Entry Fields

```json
{
  "id": "unique_site_id",
  "primaryUrl": "https://example.com/",
  "mirrors": ["https://mirror.example.org/"],
  "name": "Display Name",
  "description": "Optional one-line note shown on the card",
  "scheduleUrl": "https://example.com/schedule",
  "categoryId": "featured",
  "badges": ["Tag1", "Tag2"],
  "priority": 10,
  "isFeatured": true
}
```

- `mirrors`: Fallback URLs checked automatically if `primaryUrl` goes down.
- `scheduleUrl`: Optional — adds a 1-tap **Schedule** badge directly on the catalog card.
- `priority`: Higher numbers appear first inside their category.
