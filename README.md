# The Joy of Cutting Onions

A static, GitHub Pages-ready microsite about the craft and pleasure of cutting onions well.

## What is included

- A custom one-page website with original SVG branding and artwork
- Responsive layout with interactive cut-style and tempo controls
- A lightweight analytics adapter in `script.js`
- A GitHub Actions workflow that deploys the static files to GitHub Pages

## Project structure

- `index.html`: main landing page
- `styles.css`: all visual styling and responsive layout rules
- `script.js`: interactions, scroll reveals, and analytics events
- `site-config.js`: repo URL and analytics configuration
- `assets/logo.svg`: site logo
- `assets/onion-hero.svg`: main illustration
- `.github/workflows/deploy-pages.yml`: GitHub Pages deployment workflow

## Local preview

From this directory:

```bash
python3 -m http.server 4173
```

Then open `http://localhost:4173`.

## Enable analytics

The site always keeps local-only preview counters in `localStorage` so you can verify that events are firing.

For live analytics on a deployed site, edit `site-config.js`:

```js
window.ONION_SITE = {
  repoUrl: "https://github.com/svenhelps/joy-of-cutting-onions",
  analytics: {
    provider: "ga4",
    gaMeasurementId: "G-XXXXXXXXXX",
  },
};
```

Tracked events:

- `page_view`
- `hero_cta`
- `deploy_cta`
- `tempo_changed`
- `cut_style_changed`

## Deploy with GitHub Pages

1. Create a GitHub repository and push this directory as the repo root.
2. Keep the default branch as `main`.
3. In GitHub Pages settings, use `GitHub Actions` as the source.
4. The included workflow will publish the site automatically on pushes to `main`.

## Suggested git setup

If you want to initialize the repo locally before pushing:

```bash
git init
git branch -M main
git config user.name svenhelps
git config user.email svenhelps@users.noreply.github.com
git add .
git commit -m "Initial site for The Joy of Cutting Onions"
```
