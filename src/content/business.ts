/**
 * PAPA MASALA — single source of truth.
 *
 * Every fact on the site is read from this file. If something is marked TODO, it has NOT been
 * confirmed by the owner yet. The site hides it or shows "Call us for details" instead.
 * Never replace a TODO with a guess: ask the owner (see "Questions to ask the owner" in README.md).
 *
 * After editing: commit and push to `main`. GitHub Actions rebuilds and redeploys in about a minute.
 */

export type DayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

/** 24-hour "HH:MM" in America/Los_Angeles. Use `null` for a day the truck is closed. */
export type DayHours = { open: string; close: string } | null;

export type MenuItem = {
  name: string;
  /** TODO: prices unconfirmed. Leave undefined until the owner confirms (e.g. "$11.99"). */
  price?: string;
  note?: string;
};

export type MenuCategory = {
  id: 'burgers' | 'rolls' | 'snacks' | 'shakes';
  title: string;
  items: MenuItem[];
};

export type Favorite = {
  id: 'noodle-tikki-burger' | 'tikka-burger' | 'masala-fries' | 'fish-pakoda' | 'kathi-roll' | 'mango-shake';
  name: string;
  descriptor: string;
  flag?: string;
  /** Plate label above the card, in the truck-art "HORN OK PLEASE" spirit. */
  plate: string;
};

export type Review = {
  id: string;
  /** Verbatim text. Do not edit capitalization or punctuation. */
  text: string;
  author: string;
  date: string;
  /** Reviews in the same pairGroup are never shown at the same time. */
  pairGroup?: string;
  leadingEllipsis?: boolean;
};

export const business = {
  // ---------------------------------------------------------------- flags
  /** false = concept/preview: shows the concept footer line + <meta name="robots" content="noindex">. */
  isApprovedByOwner: false,
  /** false = English only. Do NOT add Hindi/Punjabi/other script until the owner asks. */
  nativeScriptConfirmed: false,

  /**
   * Today's notice. Set a string to show a banner at the top of the site. It also replaces the
   * open/closed badge and hours status. Set it to `null` to clear it.
   * Example: "Today we're at the Kent Farmers Market until 3 PM"
   */
  notice: null as string | null,

  // ---------------------------------------------------------------- identity
  name: 'Papa Masala',
  tagline: 'Indian street food from a truck in Kent',
  cuisineDescription: 'Indian street food', // TODO: regional style unconfirmed. Do not add "Mumbai-style" etc.
  category: 'Indian street food — food truck',
  googleCategory: 'Fast food restaurant',

  // ---------------------------------------------------------------- location
  address: {
    street: '10610 SE Kent-Kangley Rd',
    city: 'Kent',
    region: 'WA',
    postalCode: '98030',
    country: 'US',
    /** Character-for-character as on Google. */
    full: '10610 SE Kent-Kangley Rd, Kent, WA 98030',
  },
  plusCode: '9RC2+MH Kent, Washington',
  geo: { lat: 47.3716992, lng: -122.1985108 },
  mapsUrl:
    'https://www.google.com/maps/place/Papa+Masala/@47.3716992,-122.1985108,17z/data=!3m1!4b1!4m6!3m5!1s0x54905f00724a0b77:0x3140012986931338!8m2!3d47.3716992!4d-122.1985108!16s%2Fg%2F11x8vpd3y_',
  googleFeatureId: '0x54905f00724a0b77:0x3140012986931338',
  directionsUrl: 'https://www.google.com/maps/dir/?api=1&destination=47.3716992,-122.1985108',
  /** Keyless Google Maps embed (no API key). Do not add an API key anywhere in this repo. */
  mapEmbedUrl:
    'https://maps.google.com/maps?q=Papa%20Masala%2C%2010610%20SE%20Kent-Kangley%20Rd%2C%20Kent%2C%20WA%2098030&ll=47.3716992,-122.1985108&z=16&output=embed',
  /**
   * TODO: confirm whether the truck is always parked at this address or sometimes moves.
   * Set to true once confirmed that it moves. That shows the "check the banner" note in Visit.
   */
  truckMoves: null as boolean | null,

  // ---------------------------------------------------------------- contact
  phone: {
    display: '(206) 493-8585',
    tel: 'tel:+12064938585',
    e164: '+1-206-493-8585',
  },
  timezone: 'America/Los_Angeles',

  /**
   * TODO: full weekly hours unconfirmed. The only known fact is "Monday: closes 9:30 PM".
   * While this is `null`, the site shows "Call for today's hours" and hides the open/closed badge.
   * Fill in ALL seven days (null = closed that day) and the badge + hours table + JSON-LD
   * openingHoursSpecification switch on automatically. Example:
   *   hours: { mon: { open: '11:00', close: '21:30' }, tue: null, ... }
   */
  hours: null as Record<DayKey, DayHours> | null,
  hoursKnownFacts: ['Monday: closes 9:30 PM'],

  // ---------------------------------------------------------------- service
  priceRange: '$10–20',
  priceNote: 'per person (reported by 50 people on Google)',
  /** As listed on Google. TODO: confirm what "Dine-in" means at the truck (e.g. picnic tables). */
  serviceOptions: ['Dine-in', 'Takeout', 'Delivery'],
  dineInDetail: null as string | null, // TODO: e.g. "Picnic tables next to the truck"

  /**
   * TODO: direct online ordering link from the owner (Toast, Square, DoorDash, etc.).
   * Hidden everywhere while null. Do NOT use Google's session "Order online" link or the
   * sponsored Uber Eats ad from the listing.
   */
  orderUrl: null as string | null,

  // ---------------------------------------------------------------- rating
  rating: {
    value: 4.9,
    count: 190,
    asOf: 'Dec 2026',
    source: 'Google',
  },

  // ---------------------------------------------------------------- food
  favorites: [
    {
      id: 'noodle-tikki-burger',
      name: 'Noodle Tikki Burger',
      descriptor: 'A burger with a tikki (spiced patty) and noodles. 11 mentions in Google reviews.',
      flag: 'Most mentioned burger',
      plate: 'NOODLE OK PLEASE',
    },
    {
      id: 'tikka-burger',
      name: 'Tikka Burger',
      descriptor: 'A tikka-style burger. 8 mentions in Google reviews.',
      plate: 'BURGER OK PLEASE',
    },
    {
      id: 'masala-fries',
      name: 'Masala Fries',
      descriptor: 'Fries tossed in masala spice.',
      plate: 'FRIES OK PLEASE',
    },
    {
      id: 'fish-pakoda',
      name: 'Fried Fish Pakoda',
      descriptor: 'Fish fried pakoda-style: a crisp, battered street snack.',
      plate: 'CRUNCH OK PLEASE',
    },
    {
      id: 'kathi-roll',
      name: 'Kathi Roll',
      descriptor: 'A filled flatbread wrap, Indian street-food classic.',
      plate: 'ROLL OK PLEASE',
    },
    {
      id: 'mango-shake',
      name: 'Mango Shake',
      descriptor: 'A mango shake. 12 mentions in Google reviews, more than any other dish.',
      flag: 'Most mentioned in reviews',
      plate: 'MANGO SHAKE AT NIGHT',
    },
  ] as Favorite[],

  /**
   * Menu board. Only categories that have items are rendered.
   * Items here are the dishes confirmed on Google's "Menu & highlights" / review mentions.
   * TODO: full menu + prices unconfirmed. Add `price: '$X.XX'` once the owner confirms.
   * TODO: ice cream appears in Google photo tags. Confirm it is on the menu before adding it.
   */
  menu: [
    { id: 'burgers', title: 'Burgers', items: [{ name: 'Noodle Tikki Burger' }, { name: 'Tikka Burger' }] },
    { id: 'rolls', title: 'Rolls', items: [{ name: 'Kathi Roll' }] },
    { id: 'snacks', title: 'Snacks', items: [{ name: 'Masala Fries' }, { name: 'Fried Fish Pakoda' }] },
    { id: 'shakes', title: 'Shakes', items: [{ name: 'Mango Shake' }] },
  ] as MenuCategory[],
  menuIsComplete: false, // TODO: set true once the full menu is entered

  // ---------------------------------------------------------------- reviews (verbatim)
  reviews: [
    {
      id: 'brandon-1',
      text: 'This place is a hidden gem a small locally owned business serving delicious Indian street food full of authentic flavor.',
      author: 'Brandon N.',
      date: 'May 2026',
      pairGroup: 'brandon',
    },
    {
      id: 'brandon-2',
      text: 'The food was well-seasoned with the perfect hint of spice, and the portions were satisfying and packed with protein.',
      author: 'Brandon N.',
      date: 'May 2026',
      pairGroup: 'brandon',
    },
    {
      id: 'lakshya',
      text: 'Their mango shake, noodle tikki burger, and kathi roll are the best—best Indian flavors.',
      author: 'Lakshya H.',
      date: 'Jul 2026',
    },
    {
      id: 'pearl',
      text: 'looking for a place to grab some delicious affordable food in Kent',
      author: 'Pearl L.',
      date: 'Jun 2026',
      leadingEllipsis: true,
    },
  ] as Review[],

  // ---------------------------------------------------------------- TODOs
  /** TODO: socials unconfirmed. e.g. { instagram: 'https://instagram.com/...' } */
  socials: {} as Partial<Record<'instagram' | 'facebook' | 'tiktok' | 'yelp', string>>,

  /**
   * TODO: photos. Do NOT download or hotlink Google Maps photos. Ask the owner for originals.
   * Drop files into public/photos/ and list them here, e.g. { src: 'photos/truck.webp', alt: '...' }.
   * While empty, the site shows painted "Photo coming soon" placeholders.
   */
  photos: [] as { src: string; alt: string }[],

  // ---------------------------------------------------------------- site
  site: {
    owner: 'saiharshilk',
    repo: 'papa-masala-kent',
    /** Absolute URL of the deployed site (canonical, og:url, JSON-LD). */
    url: 'https://saiharshilk.github.io/papa-masala-kent/',
    title: 'Papa Masala | Indian Street Food Truck in Kent, WA',
    description:
      'Indian street-food truck at 10610 SE Kent-Kangley Rd, Kent — noodle tikki burgers, tikka burgers, masala fries, fish pakoda, kathi rolls and mango shakes. Rated 4.9 on Google.',
  },
};

export type Business = typeof business;
