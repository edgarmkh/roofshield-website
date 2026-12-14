# Company website (static, one page)

Plain HTML/CSS/JS. No build step, no framework. Works on any host, including Hostinger shared hosting.

## Files
- `index.html` – page content (hero, packages, estimator, founder story, how it works, WhatsApp CTA)
- `config.js` – **everything still to be decided**: company name, WhatsApp number, package names/prices/features, roof size ranges, discount % and minutes
- `styles.css` – brand colours and fonts at the top (`:root`), taken from `/brand/tokens.json`
- `script.js` – fills placeholders, package cards, estimator maths, countdown, WhatsApp message
- `robots.txt` – allows all search engines. There is deliberately no noindex tag anywhere on the site.
- `assets/` – Roof Shield logo (`logo.svg`), reverse logo for the dark footer, and favicon. Source files are in `/brand/logos/`.

## Changing things
- New name or phone number: edit `config.js` only.
- New logo: overwrite the SVGs in `assets/`.
- Page title / Google description: top of `index.html` (`<title>`, `<meta name="description">`).

## Estimator maths
price = roof area (m²) × package rate. Each range shows low–high (e.g. 100–150 m² × 225 = AED 22,500–33,750),
then the same with the discount applied. "Under 50" shows "up to", "Over 200" shows "from".
The WhatsApp button sends the home type, floors, area, all three prices and a discount code (ROOF####).

## Deploying via GitHub → Hostinger
1. Push this folder to the root of a GitHub repository.
2. In Hostinger hPanel: Websites → your site → Advanced → **GIT**. Add the repository URL, branch `main`, install path empty (public_html).
3. Turn on **Auto Deployment** and add the webhook URL Hostinger shows to GitHub (repo Settings → Webhooks), so every push updates the site.
4. Connect the domain and enable SSL in hPanel.

## Search and link previews
- Title and description target "roof waterproofing", "roof sealing", "roof leak repair", "Dubai", "villas", "townhouses".
- `assets/og-image.jpg` (1200×630) is the picture WhatsApp and other apps show when the link is shared.
- Favicon: `assets/favicon.svg` plus PNG fallbacks and an Apple touch icon.
- Business details for Google are in the JSON-LD block in `<head>`.
- **Domain:** the canonical URL, og:image, sitemap and robots.txt assume `https://roofshield.ae`. If you buy a different domain, search-and-replace `roofshield.ae` across the repo.
- There is no `noindex` anywhere, on purpose.
