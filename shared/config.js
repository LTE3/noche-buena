/* Noche Buena: the one place for facts that change. Every version reads this.
   Anything marked PLACEHOLDER is a guess the owner still has to confirm. */
window.NB = {
  name: "Noche Buena",
  tagline: "A Latin Holiday Experience",
  subline: "Cocktails • Music • Culture • Christmas Vibes",

  // Opening night confirmed by owner: Thursday December 10, 2026. Closing date is still a PLACEHOLDER. Keep the -05:00 offset (New York, winter).
  openingDate: "2026-12-10T17:00:00-05:00",
  closingDate: "2027-01-10T02:00:00-05:00",

  // Venue and address confirmed by owner.
  area: "Glendale, Queens",
  venue: "Stadium",
  address: "66-48 Myrtle Ave, Glendale, NY 11385",
  mapsQuery: "66-48 Myrtle Ave, Glendale, NY 11385",                       // e.g. "123 Example Ave, Queens, NY". Empty = map buttons hidden.

  // Hours confirmed by owner (Thursday to Sunday).
  hours: [
    { day: "Thursday", time: "5 PM – 12 AM" },
    { day: "Friday",   time: "5 PM – 2 AM" },
    { day: "Saturday", time: "5 PM – 2 AM" },
    { day: "Sunday",   time: "5 PM – 2 AM" },
  ],
  closedLine: "Monday – Wednesday: closed",

  // This weekend only (owner, Dec 10): Fri Dec 11 to Sun Dec 13 at Don Rique, 2 Knickerbocker Ave, Brooklyn
  // (next to 428 Johnson Ave). The banners on splash and home hide themselves after awayUntil.
  awayUntil: "2026-12-14T03:00:00-05:00",
  opentableUrl: "https://www.opentable.com/r/don-rique-brooklyn", // Don Rique's OpenTable page (listed at 2 Knickerbocker Ave). Empty = no booking button in the banner.

  email: "admin@pulsetix.ai",          // Empty = email buttons scroll to the reserve section.
  instagram: "northpolepopup",         // handle, without the @
  reserveUrl: "/noche-buena/reserve/", // the booking page. Change the path when the site moves to its own domain.

  // Booking. Owner: mystery package for now; contents to be decided. Price is still the North Pole PLACEHOLDER.
  resyVenueId: "",                     // Resy venue number. Empty = the table button says the Resy link is coming.
  resyUrl: "",                         // or a full Resy page link
  packageName: "Noche Buena Mystery Package",
  packageForSale: false,               // false = package shown as coming soon; nobody can buy it
  packagePrice: 19.99,                 // per person, USD
  packageIncludes: ["A holiday surprise for each guest", "What's inside stays secret", "Revealed at your table", "Table reservation included"],
  maxPeople: 10,
  stripePublishableKey: "",            // empty = DEMO MODE: nobody is charged, bookings stay on this device
  apiBase: "",                         // booking backend address, set together with the Stripe key

  flags: [
    { code: "do", name: "Dominican Republic", ext: "webp" },
    { code: "pr", name: "Puerto Rico",        ext: "svg" },
    { code: "cu", name: "Cuba",               ext: "svg" },
    { code: "jm", name: "Jamaica",            ext: "svg" },
    { code: "co", name: "Colombia",           ext: "svg" },
    { code: "mx", name: "Mexico",             ext: "webp" },
    { code: "ve", name: "Venezuela",          ext: "svg" },
    { code: "hn", name: "Honduras",           ext: "svg" },
    { code: "sv", name: "El Salvador",        ext: "webp" },
  ],
};
