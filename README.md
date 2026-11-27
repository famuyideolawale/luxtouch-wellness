# Lux Touch Wellness — static website

Plain HTML, CSS and JavaScript. No build step.

## Run locally (port 5935)
- Double-click `start-server.bat`, or
- In this folder run: `python -m http.server 5935` (or `npx serve -l 5935 .`)
- Open http://localhost:5935

## Pages
`index.html` (2-slide hero), `services.html`, `corporate.html`, `products.html`, `about.html`, `contact.html` (booking form that opens WhatsApp with the details filled in).

## Before going live
1. Put the WhatsApp number in `js/main.js` → `WHATSAPP_NUMBER` (e.g. `2348012345678`). Until then, booking buttons open Instagram.
2. Replace every `[YOUR PRICE]`, `[YOUR NUMBER]` and `[ADD YOUR STORY…]` placeholder.
3. Swap stock photos in `assets/images/` for your own shoot when ready (keep the same file names).

## Photo credits
All photos are from Unsplash (free to use under the Unsplash License). Original photo IDs are in `CREDITS.md`.
