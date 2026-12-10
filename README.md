# Z Imagery: portfolio website

A static, single-page website for Z Imagery's convocation (pre-convo and post-convo), engagement and wedding photography. No build step and no backend: plain HTML, CSS and JavaScript.

**Live site:** https://idzuan6-coder.github.io/Portfolio-Zuanimagery/

## What's on the page

- Hero with the Z Imagery logo and an auto-scrolling strip of featured photos
- Portfolio of 334 photos (about 15 from each of the 23 shared albums) with filters: Pre-convo, Post-convo, Engagement, Wedding, and a full-screen viewer (arrow keys, swipe, Esc)
- Services, how booking works, about, and a contact section
- Enquiry form that writes the message for you and opens WhatsApp (+60 11-5357 2510) or email (kidzuan6@gmail.com), plus links to Instagram (@zuanimagery)

## Files

| Path | What it is |
| --- | --- |
| `index.html` | The page, including the inline logo |
| `css/style.css` | All styles (brand colours are at the top) |
| `js/main.js` | Gallery, viewer, photo strip and enquiry form |
| `js/photos.js` | The list of portfolio photos, in display order |
| `images/grid/` | 640px-wide WebP photos for the grid |
| `images/large/` | Up to 1800px WebP photos for the full-screen viewer |
| `assets/` | Logo (SVG), favicons and the link-preview image |

## Preview locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Publishing (GitHub Pages, free)

GitHub Pages serves the site straight from the `main` branch, at https://idzuan6-coder.github.io/Portfolio-Zuanimagery/.

- **Switch it on (once):** in the repository on GitHub, open Settings, then Pages. Under "Build and deployment", set Source to "Deploy from a branch", choose `main` and `/ (root)`, and save. The site goes live a minute or two later.
- **Update it:** push changes to `main`. GitHub republishes the site by itself, usually within a couple of minutes.
- **Your own domain (optional):** add it under "Custom domain" on the same Settings page. Then change the address in the `canonical`, `og:url` and `og:image` tags and in the JSON-LD block near the top of `index.html`, so link previews keep working.

## Common edits

- **Contact details**: search `index.html` for `601153572510`, `kidzuan6@gmail.com` and `zuanimagery`, and update `WA_NUMBER` and `EMAIL` at the top of `js/main.js`.
- **Remove a photo**: delete its line from `js/photos.js` (you can also delete its two files in `images/`).
- **Add a photo**: save a 640px-wide WebP in `images/grid/` and a larger one in `images/large/` with the same name, then add a line to `js/photos.js`: `["name", "postconvo", "UKM", 640, 960, 1200, 1800, "#8a7f6d"]` (name, category, place, grid width and height, large width and height, placeholder colour). Categories are `preconvo`, `postconvo`, `engagement` and `wedding`.
- **Featured strip**: edit `window.ZI_HERO` at the bottom of `js/photos.js` (portrait photos work best).

Fonts: Archivo Narrow (headings, matching the logo lettering) and Archivo (text), both from Google Fonts.
