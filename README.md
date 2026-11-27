# Lux Touch Wellness — static website

Plain HTML, CSS and JavaScript. No build step.

## Motion
- `js/main.js` — core behaviour (booking form, WhatsApp links, menu, hero slider, page curtain). No dependencies.
- `js/motion.js` — animation layer using GSAP 3.12.5 + ScrollTrigger and Lenis smooth scroll (loaded from CDN).
  If the CDN is unreachable or a visitor has "reduce motion" turned on, the site still works and shows all content, just without animation.
- Animation hooks in the HTML: `data-split` / `data-reveal` (gentle fade up), `data-stagger` (children fade up in sequence),
  `data-img-reveal` (image fades in and settles).

## Prices
Treatment prices and durations are on `services.html` (and the "from" prices on `index.html` and in the `contact.html` form).
Every Book button opens WhatsApp with the treatment, duration and price filled in.

## Run locally (port 5935)
- Double-click `start-server.bat`, or
- In this folder run: `python -m http.server 5935` (or `npx serve -l 5935 .`)
- Open http://localhost:5935

## Pages
`index.html` (2-slide hero), `services.html`, `corporate.html`, `products.html`, `about.html`, `contact.html` (booking form that opens WhatsApp with the details filled in).

## Before going live
1. Put the WhatsApp number in `js/main.js` → `WHATSAPP_NUMBER` (e.g. `2348012345678`). Until then, booking buttons open Instagram.
2. Review the demo prices (treatments and products), replace `[YOUR NUMBER]` and the `[ADD YOUR STORY…]` placeholder.
3. Swap stock photos in `assets/images/` for your own shoot when ready (keep the same file names).

## Photo credits
All photos are from Unsplash (free to use under the Unsplash License). Original photo IDs are in `CREDITS.md`.

## Logo

The logo kit is in `assets/logo/`:

- `luxtouch-logo.svg` / `.png`: stacked logo for light backgrounds.
- `luxtouch-logo-ivory.svg`, `luxtouch-logo-dark.png`: the same for dark backgrounds.
- `luxtouch-logo-horizontal.svg`, `luxtouch-logo-ivory-horizontal.svg`: one-line versions for headers, letterheads and email signatures.
- `lt-mark.svg` (gold), `lt-mark-ink.svg`, `lt-mark-ivory.svg`, `lt-mark-512.png`: the LT mark on its own (profile pictures, stamps, packaging).
- `favicon.svg`, `apple-touch-icon.png`: browser tab and home-screen icons.

The fonts are embedded in the SVG files, so they look the same everywhere. The site draws the mark from an inline `<symbol id="lt-mark">` at the top of each page.
