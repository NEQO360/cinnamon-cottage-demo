# Cinnamon Cottage Bentota — demo website

A static, no-build-tools demo site for a 5-room riverside villa in Bentota,
Sri Lanka, currently listed on Airbnb. Built as a starting point to show
the client before investing in a production build.

## What's here

- `index.html` — landing page (hero, amenities, room preview, gallery, reviews)
- `about.html` — the cottage's story, setting and design
- `contact.html` — contact form + details + embedded map
- `reserve.html` — all 5 rooms, an availability calendar, and a reservation request form
- `css/style.css` — shared design system (colors, type, components)
- `js/main.js` — nav toggle, shared footer, gallery lightbox
- `js/calendar.js` — the month-by-month availability calendar widget
- `js/booking.js` — room selection + reservation/contact form handling
- `data/availability.js` — the room availability data the calendar reads (currently **mock/simulated** data)
- `scripts/sync-airbnb.js` — a real, working Node script to pull Airbnb's calendar export and regenerate `data/availability.js`

## Running it

No build step, no dependencies. Either:

- Double-click `index.html` to open it directly in a browser, **or**
- Serve it locally so it behaves exactly like a deployed site:
  ```
  npx serve .
  ```
  then open the printed `http://localhost...` URL.

Everything (fonts, placeholder photos, the embedded map) loads from the
internet, so an internet connection is needed to see it fully styled.

## Placeholder content — swap before launch

- **Photos**: the river, kayaking, boat-safari and food photos are real
  (the actual Bentota River / Madu Ganga and genuine Sri Lankan dishes,
  sourced from Wikimedia Commons — all freely licensed). Room interiors,
  the exterior and the outdoor shower have **no real photo available yet**
  and show an honest gradient placeholder tile (`.photo-placeholder` in
  `css/style.css`) instead of a mismatched stock photo. Replace those
  placeholders — in `index.html`, `about.html`, and the room cards
  rendered by `js/booking.js` — with real photos exported from the
  Airbnb listing (https://www.airbnb.com/rooms/4479890) or from the
  owner directly.
- **Contact details**: `contact.html` has placeholder phone/email —
  search for `(placeholder` in that file.
- **Room names/count**: 5 rooms are stubbed out in `data/availability.js`
  (River View, Garden, Family Suite, Spice Garden, Riverside Deluxe) —
  rename/adjust to match the client's actual room names.
- **Pricing**: no nightly rates are shown anywhere except the boat
  safari (Rs. 4,000/hr, as given). Add room rates once the client confirms them.

## How the "Airbnb sync" actually works

Airbnb doesn't give individual hosts a public API to read/write bookings.
The real, supported mechanism is the **calendar export (iCal) feature**
every Airbnb listing has, under *Listing → Availability → Sync calendars →
Export calendar*. That gives a private `.ics` URL listing all booked dates.

This demo simulates that:

- `data/availability.js` holds the blocked date ranges the calendar reads.
  Right now it's hand-written mock data so the calendar has something
  realistic to show.
- `scripts/sync-airbnb.js` is a **real, working script** (no dependencies
  beyond Node itself) that fetches one or more Airbnb `.ics` export URLs,
  parses the booked date ranges, and rewrites `data/availability.js` in
  the exact format the site expects.

To go live with real syncing:

1. In Airbnb, copy the `.ics` export URL for the listing (or for each
   room, if the 5 rooms are separate Airbnb listings).
2. Paste those URLs into the `ROOMS` array at the top of `scripts/sync-airbnb.js`.
3. Run `node scripts/sync-airbnb.js` once to confirm it pulls real data.
4. Schedule it to run automatically (hourly is plenty) via cron or
   Windows Task Scheduler — instructions are in the script's header comment.
5. Host the site somewhere the script can write to `data/availability.js`
   on a schedule (a small VPS, or a scheduled GitHub Action that commits
   the regenerated file and redeploys).

This keeps the site's calendar accurate without needing Airbnb API access,
a paid channel-manager subscription, or a rewrite of the reservation flow.

## Reservation & contact forms — current scope

Per the agreed demo scope, there's no payment flow and no live booking
engine. Both forms:

- Validate on the client (dates don't overlap Airbnb's blocked ranges,
  check-out is after check-in, required fields are filled).
- Save the submission to the browser's `localStorage` (open devtools →
  Application → Local Storage → `cinnamonCottageSubmissions` to inspect
  it) and log it to the console — useful for demoing the flow, but
  **nothing is actually emailed or persisted anywhere real yet.**

Before launch, wire the `<form>` submit handlers in `js/booking.js`
(`initBookingForm` / `initContactForm`) to an actual delivery mechanism,
for example:

- **Formspree** or **Getform** — point the form at their endpoint, no backend needed.
- **EmailJS** — send directly from the browser via their JS SDK.
- A small backend endpoint (Node/PHP) that emails the host and/or writes
  to a real database, if you want reservation requests tracked centrally
  rather than just emailed.

## Design notes

- Fonts: Fraunces (headings) + Jost (body), loaded from Google Fonts.
- Palette: deep green + terracotta + warm cream, meant to evoke the
  garden/river setting without leaning on generic "tropical" clichés.
- No JS framework or bundler — plain HTML/CSS/JS on purpose, so the
  client (or another developer) can host this anywhere (Netlify, GitHub
  Pages, S3, cPanel) with zero build step.
