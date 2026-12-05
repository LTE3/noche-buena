/* Noche Buena: the one place for facts that change. Every version reads this.
   Anything marked PLACEHOLDER is a guess the owner still has to confirm. */
window.NB = {
  name: "Noche Buena",
  tagline: "A Latin Holiday Experience",
  subline: "Cocktails • Music • Culture • Christmas Vibes",

  // Opening night confirmed by owner: Thursday December 10, 2026. Closing date is still a PLACEHOLDER. Keep the -05:00 offset (New York, winter).
  openingDate: "2026-12-10T17:00:00-05:00",
  closingDate: "2027-01-10T02:00:00-05:00",

  // Venue confirmed by owner: Stadium. Street address still needed (several NYC venues use this name).
  area: "New York City",
  venue: "Stadium",
  address: "Address coming soon",
  mapsQuery: "",                       // e.g. "123 Example Ave, Queens, NY". Empty = map buttons hidden.

  // Hours from the owner's notes (Thursday to Sunday).
  hours: [
    { day: "Thursday", time: "5 PM – 12 AM" },
    { day: "Friday",   time: "5 PM – 2 AM" },
    { day: "Saturday", time: "5 PM – 2 AM" },
    { day: "Sunday",   time: "5 PM – 2 AM" },
  ],
  closedLine: "Monday – Wednesday: closed",

  email: "",                           // PLACEHOLDER. Empty = email buttons scroll to the reserve section.
  instagram: "",                       // PLACEHOLDER handle, without the @
  reserveUrl: "/noche-buena/reserve/", // the booking page. Change the path when the site moves to its own domain.

  // Booking. PLACEHOLDER package copied from the North Pole pop-up; owner to confirm.
  resyVenueId: "",                     // Resy venue number. Empty = the table button says the Resy link is coming.
  resyUrl: "",                         // or a full Resy page link
  packageName: "Noche Buena Holiday Package",
  packagePrice: 19.99,                 // per person, USD
  packageIncludes: ["Custom branded mug", "Christmas hat", "1 signature cocktail", "20% off 1 dessert"],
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
