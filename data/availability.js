// Room availability data for the reservation calendar.
//
// This file is the single source of truth the browser reads (loaded as a
// plain <script>, not fetch()'d, so the demo works straight from file://
// with no local server needed).
//
// In production this file is regenerated automatically by
// scripts/sync-airbnb.js, which pulls each room's Airbnb "Export Calendar"
// .ics feed and rewrites the `blocked` ranges below — see README.md.
//
// Each blocked range is [start, end) in YYYY-MM-DD: the start date is the
// first blocked night, the end date is the checkout/turnover day and is
// itself bookable as a new check-in.

window.AVAILABILITY_DATA = {
  lastSynced: "2026-07-14T06:00:00Z",
  source: "Airbnb iCal export (simulated data for demo — see scripts/sync-airbnb.js)",
  rooms: [
    {
      id: "river-view",
      name: "River View Room",
      maxGuests: 2,
      blurb: "Private balcony looking straight onto the Bentota River.",
      blocked: [
        ["2026-07-18", "2026-07-21"],
        ["2026-08-02", "2026-08-05"],
        ["2026-08-20", "2026-08-23"]
      ]
    },
    {
      id: "garden-room",
      name: "Garden Room",
      maxGuests: 2,
      blurb: "Tucked among the spice trees, with an outdoor-style rain shower.",
      blocked: [
        ["2026-07-16", "2026-07-17"],
        ["2026-07-27", "2026-07-31"],
        ["2026-09-01", "2026-09-04"]
      ]
    },
    {
      id: "family-suite",
      name: "Family Suite",
      maxGuests: 4,
      blurb: "Our largest room — two beds, ideal for families travelling with children.",
      blocked: [
        ["2026-07-22", "2026-07-26"],
        ["2026-08-10", "2026-08-17"]
      ]
    },
    {
      id: "spice-garden-room",
      name: "Spice Garden Room",
      maxGuests: 2,
      blurb: "A ground-floor room opening straight onto the mango and cinnamon trees.",
      blocked: [
        ["2026-07-15", "2026-07-16"],
        ["2026-08-05", "2026-08-09"],
        ["2026-08-28", "2026-09-02"]
      ]
    },
    {
      id: "riverside-deluxe",
      name: "Riverside Deluxe",
      maxGuests: 3,
      blurb: "Our most spacious river-facing room, with a daybed and wide balcony.",
      blocked: [
        ["2026-07-24", "2026-07-29"],
        ["2026-08-14", "2026-08-19"]
      ]
    }
  ]
};
