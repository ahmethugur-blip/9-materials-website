# 9 Materials — Website

A dark obsidian & thermal copper architectural material-science website for **9 Materials** (*Material intelligence for a more resilient future*).

## Features
- **Full Dark Obsidian & Copper Design System:** Unified palette (`#111110`, `#141413`, `#1C1B19`, `#B84A1E`, `#E88C58`) with `Space Grotesk`, `Inter`, and `JetBrains Mono`, plus a scalable 3×3 molecular lattice SVG logo.
- **Paint-Applied Coating & Recycled-Marble Plaster Showcase (`#products`):** Clearly differentiates the water-based roller/spray fire-resistant nano coating from the wet-marble-slurry roughcast plaster.
- **Specifier Hub (`#coating-details`):** EN 13501-1 `A2-s1,d0` (`ERA-26-152` / `FTST26623`, `0.8 mm` steel) dossier, interactive 8-substrate compatibility explorer, and coverage/packaging estimator (`~1 kg/m²`, `10 kg / 20 kg` pails) with inquiry pre-fill.
- **Interactive Nanoscale Lab (`#technology`):** Clickable `01`–`04` accordion pillars synced with a live multi-layer SVG cross-section schematic.
- **Circular Marble Slurry Pipeline (`#circular`):** Interactive 4-stage flow highlighting zero-drying-stage wet intake.
- **Production Contact Delivery (`#contact` + `/api/contact`):** Serverless email delivery via Resend on Vercel, optional Formspree static fallback in `scripts/config.js`, and instant WhatsApp (`+90 532 316 14 54`) + clipboard brief handoff.

## Local Preview
```bash
python3 -m http.server 8490 --bind 127.0.0.1
```

## Deploy to Vercel + Enable Live Email Delivery
1. Push this repo to GitHub.
2. Import the repository into **Vercel** (Framework Preset: `Other`, Output Directory: `.`).
3. In Vercel **Project Settings → Environment Variables**, add:
   - `RESEND_API_KEY` — API key from [resend.com](https://resend.com)
   - `CONTACT_TO_EMAIL` — your destination inbox (e.g., `info@9materials.com`)
   - `CONTACT_FROM_EMAIL` — optional verified sender domain
4. Redeploy — `POST /api/contact` will automatically deliver inquiries to your inbox.
