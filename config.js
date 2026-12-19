/*
 * SITE SETTINGS
 * Everything that is still undecided lives here. Change a value, save,
 * and the whole site updates. No other file needs editing.
 */
window.SITE = {
  // Brand (pending: naming thread)
  companyName: "Roof Shield",
  tagline: "Roof waterproofing for villas & townhouses",

  // Contact (pending: real number). Use international format, digits only.
  whatsappNumber: "971557567003",         // swap for branded number later
  phoneDisplay: "+971 55 756 7003",
  email: "hello@roofshield.ae",

  // Packages (names chosen; features/warranty are draft copy). Price is AED per square meter.
  packages: [
    {
      id: "basic",
      name: "Seal",
      price: 115,
      blurb: "Reliable seal for roofs in good condition.",
      features: [
        "Surface cleaning & crack repair",
        "Acrylic waterproof coating",
        "5-year warranty"
      ]
    },
    {
      id: "mid",
      name: "Guard",
      price: 225,
      blurb: "Our most chosen package for Dubai villas.",
      features: [
        "Everything in Seal",
        "Reinforced membrane layer",
        "Heat-reflective top coat",
        "10-year warranty"
      ],
      popular: true
    },
    {
      id: "top",
      name: "Fortress",
      price: 425,
      blurb: "Full system for older or leaking roofs.",
      features: [
        "Everything in Guard",
        "Polyurethane / torch-on system",
        "Thermal insulation layer",
        "20-year warranty"
      ]
    }
  ],

  // Estimator roof size ranges, in square meters.
  // min/max are used to show a price range. min: 0 shows "up to", max: null shows "from".
  areaRanges: [
    { label: "Under 50 m²",   min: 0,   max: 50 },
    { label: "50 – 100 m²",   min: 50,  max: 100 },
    { label: "100 – 150 m²",  min: 100, max: 150 },
    { label: "150 – 200 m²",  min: 150, max: 200 },
    { label: "Over 200 m²",   min: 200, max: null }
  ],

  // Booking calendar ("Book a visit" section).
  // Edgar controls the dates here. Only the days listed in "days" can be booked.
  booking: {
    // Days that can be booked: 0 = Sunday, 5 = Friday, 6 = Saturday.
    days: [5, 6, 0],
    // Time slots offered on each open day (2 hours apart).
    slots: ["9:00 AM", "11:00 AM", "1:00 PM", "3:00 PM"],
    // How far ahead people can book, and how much notice you need.
    weeksAhead: 6,
    minNoticeDays: 1,
    // Close a whole day: add its date as "YYYY-MM-DD".
    blockedDates: [
      // "2027-01-02",
    ],
    // Close single slots on a day that stays open.
    blockedSlots: {
      // "2027-01-03": ["9:00 AM", "11:00 AM"],
    },
    // Google Calendar booking page (admin@roofshield.ae). When set, visitors
    // choose "Book on our calendar" or "Book on WhatsApp". Leave "" to show
    // only the WhatsApp booking form.
    googleBookingUrl: "https://calendar.google.com/calendar/appointments/schedules/AcZssZ0hqo98v7SnFi8rkB1XyDEJDAUu83-9_oXm04OKjpJFzaI8OvdF0msD6XCd1XSHsmOWjK_yZdbj"
  },

  // Limited-time offer shown after the estimate.
  offer: {
    discountPercent: 15,
    minutes: 15
  }
};
