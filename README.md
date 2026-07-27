# MERIDIAN — Travel Website

A full front-end travel website (home page, destinations, packages, offers,
gallery, reviews, about, contact) plus an optional lightweight Node/Express
backend for the contact form and newsletter signup.

## Structure

```
travel-website/
├── index.html          Single-page site: all sections live here
├── css/
│   └── style.css       All styling, design tokens, responsive rules
├── js/
│   └── script.js       All data + interactivity (vanilla JS, no build step)
└── server/              OPTIONAL backend
    ├── server.js        Express API: /api/contact, /api/newsletter
    ├── package.json
    └── data/             Created automatically at first run (contacts.json, subscribers.json)
```

## Run the front end (no backend required)

The site works completely on its own — the contact form simulates a
successful send if no backend is running.

**Option A — VS Code Live Server (recommended)**
1. Open the `travel-website` folder in VS Code.
2. Install the "Live Server" extension (ritwickdey.liveserver) if you don't have it.
3. Right-click `index.html` → "Open with Live Server".

**Option B — plain file open**
Just double-click `index.html`. Almost everything works this way; a local
server is only needed so the optional `fetch()` call to the backend behaves
consistently across browsers.

## Run the optional backend (real full-stack setup)

```bash
cd server
npm install
npm start
```

This starts an API at `http://localhost:4000`:

- `POST /api/contact` — validates and stores contact form submissions in `server/data/contacts.json`
- `GET /api/contact` — lists everything received so far (debug/admin view)
- `POST /api/newsletter` — stores newsletter emails in `server/data/subscribers.json`
- `GET /api/health` — health check

With the backend running, submitting the contact form on the site sends a
real request and writes the entry to disk. Without it, the front end
gracefully falls back to a simulated confirmation, so the demo never breaks.

## Customizing

- **Destinations, packages, offers, gallery, reviews** — all content lives as
  plain JS arrays at the top of `js/script.js`. Edit those arrays; the page
  re-renders from them automatically.
- **Colors & type** — CSS custom properties at the top of `css/style.css`
  under `:root`.
- **Images** — currently pulled from Unsplash by URL. Swap any `img` value
  for your own photo path (e.g. `assets/bali.jpg`) if you'd rather ship the
  images locally.

## Features implemented

- Sticky navbar with scroll-aware styling, active-section highlighting, mobile hamburger menu
- Hero banner with animated gradient background, parallax drift, and animated stat counters
- Search bar with destination autocomplete, feeding the destinations filter
- Popular destinations grid with tag filtering (Coast / Mountain / Culture / Adventure)
- Travel package "boarding pass" cards that open a full itinerary modal with day-by-day plan and Book Now action
- Featured offers with live countdown timers and copy-to-clipboard promo codes
- Image gallery with a keyboard-navigable lightbox (Esc / ← / →)
- Customer review carousel with auto-rotate, dot navigation, and manual controls
- About section with stats and a boarding-pass-stamp visual motif
- Contact form with client-side validation, inline errors, and a real backend call (with graceful offline fallback)
- Newsletter signup in the footer
- Footer with sitemap links and social icons
- Responsive design down to small mobile widths
- Smooth scrolling, scroll-reveal animations, and hover micro-interactions throughout
