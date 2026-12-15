/**
 * UI strings. English only for now.
 * To add a second language later (only if the owner asks, and only after setting
 * `nativeScriptConfirmed: true` in business.ts): copy `en`, translate the values, add it to
 * `dictionaries`, and switch `locale`. Facts (names, address, phone) stay in business.ts.
 */
const en = {
  skipToContent: 'Skip to content',
  nav: {
    menu: 'Menu',
    burgerLab: 'Burger Lab',
    about: 'About',
    visit: 'Visit',
    reviews: 'Reviews',
    openMenu: 'Open navigation',
    closeMenu: 'Close navigation',
    hornOn: 'Horn sound: on',
    hornOff: 'Horn sound: off',
  },
  actions: {
    call: 'Call',
    directions: 'Directions',
    getDirections: 'Get Directions',
    order: 'Order online',
    copy: 'Copy address',
    copied: 'Copied!',
    dismiss: 'Dismiss notice',
    readAllReviews: (n: number) => `Read all ${n} reviews on Google`,
  },
  hero: {
    services: (services: string[], price: string) => `${services.join(' · ')} · ${price}`,
    tilt: 'Tilt to look around',
    canvasLabel:
      'Animated 3D illustration of the Papa Masala food truck at golden hour, painted in Indian truck-art style, with masala fries, a mango shake and fish pakoda on the counter.',
    posterAlt: 'Illustration of the painted Papa Masala food truck at golden hour.',
  },
  rating: {
    badge: (v: number, c: number, asOf: string) => `${v} ★ · ${c} Google reviews · as of ${asOf}`,
    short: (v: number, c: number) => `${v} ★ (${c})`,
    aria: (v: number, c: number, asOf: string) =>
      `Rated ${v} out of 5 from ${c} Google reviews, as of ${asOf}. Opens Google Maps.`,
  },
  favorites: {
    plate: 'TRUCK FAVORITES',
    title: 'Truck favorites',
    intro: 'The dishes customers mention most on Google. Ask at the window for the full menu.',
    noPrices: 'Prices at the truck',
    photoSoon: 'Photo coming soon',
    pedestalLabel: (name: string) => `3D illustration of ${name} on a steel plate.`,
    spicy: 'Hungry for more? Ask at the window for the full menu.',
  },
  burgerLab: {
    plate: 'SAUCE OK PLEASE',
    title: 'Burger Lab',
    intro: 'Take the Noodle Tikki Burger apart. Drag, scroll, use the slider or the ← → keys to stack it back up.',
    layers: ['Toasted bun', 'Sauces', 'Noodles', 'Tikki (spiced patty)', 'Toasted bun'],
    introStill: 'The Noodle Tikki Burger, taken apart and stacked back up.',
    sliderLabel: 'Stack the burger',
    exploded: 'Exploded',
    stacked: 'Stacked',
    allergen: 'Ask at the truck for exact ingredients and allergens.',
    srSummary: 'Noodle Tikki Burger layers, top to bottom:',
    canvasLabel: 'Interactive 3D exploded view of a noodle tikki burger.',
    stillExploded: 'Exploded view',
    stillStacked: 'Stacked view',
  },
  menu: {
    plate: 'MENU OK PLEASE',
    title: 'Menu',
    board: 'Full menu on the truck',
    callLine: (phone: string) => `call ${phone}`,
    partial: 'Customer favorites shown. Full menu and prices are on the truck.',
    priceAtTruck: 'ask',
  },
  about: {
    plate: 'LOCAL OK PLEASE',
    title: 'About the truck',
    // Honest copy only. Themes from Google reviews in our own words: big portions, value, friendly service.
    body: [
      'Papa Masala is a small, locally owned Indian street-food truck in Kent, Washington.',
      'The menu is tight: burgers, rolls, fries, fish pakoda and mango shakes. Customers on Google keep mentioning big portions, fair prices and friendly service.',
    ],
    ratingLine: (v: number, c: number) => `Rated ${v} by ${c} customers on Google.`,
  },
  reviews: {
    plate: 'REVIEW OK PLEASE',
    title: 'What people say',
    source: (date: string) => `Google review, ${date}`,
    pause: 'Pause rotating reviews',
    play: 'Play rotating reviews',
  },
  visit: {
    plate: 'PARK OK PLEASE',
    title: 'Visit the truck',
    address: 'Address',
    plusCode: 'Plus Code',
    hours: 'Hours',
    phone: 'Phone',
    services: 'Service',
    callForHours: 'Call for today’s hours',
    knownHours: 'Known so far',
    openNow: 'Open now',
    closedNow: 'Closed now',
    closesAt: (t: string) => `until ${t}`,
    opensAt: (t: string) => `opens ${t}`,
    closed: 'Closed',
    today: 'Today',
    movesNote: 'Food truck — check the banner at the top for where we are today.',
    mapTitle: 'Map showing Papa Masala at 10610 SE Kent-Kangley Rd, Kent, WA',
    noticeOverride: 'Today’s update',
    dineInDetailMissing: 'Call us for details',
  },
  footer: {
    listingNote: 'Info from our Google listing.',
    concept: 'Concept site — not yet affiliated with or approved by Papa Masala',
    hornPlate: 'HORN OK PLEASE',
  },
  a11y: {
    notice: 'Notice',
    decorative: '',
  },
};

export type Strings = typeof en;
const dictionaries: Record<string, Strings> = { en };
export const locale = 'en';
export const t: Strings = dictionaries[locale];
