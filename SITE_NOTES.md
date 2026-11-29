# Site notes

This is a buildless static GitHub Pages site. `index.html` contains the app overview and coverage; `privacy.html` and `terms.html` contain the shared legal documents; `contact.html`, `responsible-play.html`, and `404.html` are standalone pages. `styles.css` is shared by every page, and `site.js` handles the copy-email button and the future California Play link. Images are in `assets/`.

To add the California Play link, put its URL in the existing `data-play-url` attribute on the Coming soon pill in `index.html`. The script turns it into a Play link. For another app, add an app card to `index.html`, using a normal Play link if available or a disabled Coming soon label if not. Add a row to the Apps covered table in both `privacy.html` and `terms.html` with its store title, package name, and Play link or Coming soon status. Update the shared policy text if the new app's practices require it.
