# Site notes

This is a buildless static GitHub Pages site. `data/apps.json` is the source for app cards, the home page's primary Play link, and the Apps covered tables on the privacy and terms pages. The hand-written fields are `brand`, `pitch`, `tags`, and `fallbackIcon`; the sync manages `title`, `icon`, `playUrl`, and `status`.

The **Sync app names and icons** GitHub Action runs daily at 06:17 UTC, on request, and when the catalog or sync script changes on `main`. It reads each listing from Google Play and commits `data/apps.json` only when an app changes. A 404 marks an app as coming soon; other errors leave its previous data intact. The site fetches the catalog without caching, so changes appear after the action publishes them.

To run the sync now, open GitHub **Actions › Sync app names and icons › Run workflow**, or run `python3 scripts/sync_play.py` locally.

To add an app, add an entry to `data/apps.json` with its `package`, `brand`, `pitch`, `tags`, and `fallbackIcon`. Also provide an initial `title`, set `icon` to the fallback icon, `playUrl` to an empty string, and `status` to `coming`. The sync fills in the Play-owned fields once the listing is live. Update the policy text if the new app's practices require it.

The static cards in `index.html` and table rows in `privacy.html` and `terms.html` remain visible without JavaScript or if the catalog cannot be fetched. Refresh this fallback HTML now and then; visitors with JavaScript see the JSON data.
