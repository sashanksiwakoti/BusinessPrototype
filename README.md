# Eyebrow Station website

A plain website for Eyebrow Station, 26 Watertower Pl, Leominster, MA. There is nothing to install or build.

## Change prices, hours, reviews or an announcement

Edit the Google Sheet linked in `site/config.js`. No upload is needed. Its "How to use" tab explains each change.

The sheet must be shared as **Anyone with the link: Viewer**. If the site can't read it, it shows the details built into `site/index.html`.

## Change photos, wording or layout

Edit the files in `site`, then commit. If Netlify is connected to this repository, it publishes the change by itself.

| File | What it holds |
|---|---|
| `site/index.html` | The page and the built-in prices |
| `site/style.css` | Fonts and shared styles |
| `site/site.js` | Slideshows and the Google Sheet connection |
| `site/config.js` | The link to the Google Sheet |
| `site/images` | Photos, drawings and the threading video |

When you replace a photo, give the new file a new name so visitors don't see the old one from their browser's memory.

## Put it online

In Netlify, choose **Add new project**, then import this repository. `netlify.toml` already tells Netlify what to publish, so leave the build settings alone.
