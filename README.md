# Blizzful Pink Eventt, concept redesign (demo)

Static demo: `index.html`, `styles.css`, `app.js`, plus `img/` (WebP photos, logo, favicon).
`report.html` is the review of the current site, linked from the demo notice at the top of the page ("Review of your current site").

## Demo behaviour
- Every call, email, Instagram link and the enquiry form opens the "Preview mode" dialog
  (one-time hosting payment, free for life after that). Nothing is sent anywhere.
- "Talk to us about going live" (in that dialog and at the very bottom of the page) opens an email.
  Put your address after `mailto:` in both links in `index.html` (search for `class="btn btn-pink talk"` and `class="talk"`).
- The Dark / Light switch sits in the top bar (inside the Menu on phones and tablets). It follows the device until
  someone flips it, then remembers the choice on that device.
- The page has `noindex` so the demo never shows up in Google. Remove that meta tag only when it becomes the real site.

## Host on GitHub Pages
1. Create a new repository and upload the contents of this folder (index.html at the root).
2. Repository → Settings → Pages → Source: "Deploy from a branch", branch `main`, folder `/ (root)`.
3. The site appears at `https://<your-username>.github.io/<repo-name>/` within a minute or two.

## Preview locally
    python3 -m http.server 8765
then open http://localhost:8765
