/**
 * Stall booking page: White Petals hall layout (from "LAYOUT WHITE PETALS.pdf", proposed count 93).
 * Positions are the PDF drawing's own coordinates (hall wall = HALL box); the page scales them.
 */

export const STALL_EMAIL = 'bidyuth@bbb-india.com';

export type StallKind = 'blue' | 'green';

export const KINDS: Record<StallKind, { label: string; size: string; price: number }> = {
  blue: { label: 'Large stall', size: '3 m × 2 m', price: 25000 },
  green: { label: 'Standard stall', size: '2 m × 2 m', price: 20000 },
};

/** Corner premium on the base price. */
export const CORNER_PREMIUM = 0.25;
// shortcut: corners = the 8 end stalls of the two centre islands; edit this list if the committee picks others
export const CORNERS = ['15', '16', '17', '18', '75', '76', '77', '78'];

/** Stalls already taken: add numbers here as bookings are confirmed. */
export const BOOKED: string[] = [];

export const STALL_INCLUDES = ['1 food coupon for stall staff', 'Price includes GST'];

export interface Stall {
  id: string;
  kind: StallKind;
  x: number;
  y: number;
  w: number;
  h: number;
  /** drawn on the layout but not open for booking */
  disabled?: boolean;
}

export const HALL = { x: 168, y: 65, w: 603, h: 1062 };

const BLUE_H = 79;
const blueCol = (x: number, top: number, ids: string[]): Stall[] =>
  ids.map((id, i) => ({ id, kind: 'blue', x, y: top + i * BLUE_H, w: 53, h: BLUE_H }));
const sq = (id: string, x: number, y: number): Stall => ({ id, kind: 'green', x, y, w: 53, h: 53 });

// centre islands: 16 rows, numbered bottom-up, 4 per row (left pair 15/16, right pair 17/18, then +4)
const islands: Stall[] = Array.from({ length: 16 }, (_, r) => {
  const n = 15 + 4 * r;
  const y = 977 - r * 52.75;
  return [sq(`${n}`, 317, y), sq(`${n + 1}`, 370, y), sq(`${n + 2}`, 503, y), sq(`${n + 3}`, 556, y)];
}).flat();

export const STALLS: Stall[] = [
  ...blueCol(184, 102, ['07', '06', '05', '04']),
  sq('81', 184, 511),
  ...blueCol(184, 564, ['S91', 'S90', '03', '02', '01']),
  ...blueCol(689, 100, ['14', '13']),
  sq('82', 689, 403),
  ...blueCol(689, 455, ['12', '11', '10', '09', '08', 'S93', 'S92']),
  ...['83', '84', '85', '86', '87', '88', 'S89'].map((id, i) => sq(id, 265 + i * 52.9, 84)),
  ...islands,
  sq('79', 176, 1066),
  // the PDF labels this cell "79" a second time: held back until its number is confirmed
  { ...sq('79-B', 229, 1066), disabled: true },
  sq('80', 281, 1066),
];

/** Openings and fixtures drawn on the plan, same coordinates. */
export const LANDMARKS = [
  { label: 'Left entry', x: 168, y: 435, w: 0, h: 80, side: 'left' },
  { label: 'Opening', x: 771, y: 290, w: 0, h: 80, side: 'right' },
  { label: 'Exit', x: 410, y: 1127, w: 105, h: 0, side: 'bottom' },
] as const;
export const HAND_WASH = { label: 'Hand wash', x: 591, y: 1085, w: 150, h: 32 };

/** Added to the booker's price when they choose to share the stall. */
export const SHARE_SURCHARGE = 5000;

export const stallPrice = (s: Stall, share = false) =>
  Math.round(KINDS[s.kind].price * (CORNERS.includes(s.id) ? 1 + CORNER_PREMIUM : 1)) + (share ? SHARE_SURCHARGE : 0);

export const STALLS_PAGE = {
  label: 'Stalls',
  title: 'Book your',
  titleAccent: 'stall',
  intro: 'Pick a stall on the hall plan to see its size and price, then send your booking request. The team confirms every booking by email.',
  planLabel: 'White Petals hall plan',
  legend: { available: 'Available', selected: 'Selected', booked: 'Booked', corner: 'Corner (+25%)' },
  emptyTitle: 'No stall selected',
  emptyBody: 'Tap any open stall on the plan.',
  corner: 'Corner stall',
  formTitle: 'Your details',
  submit: 'Send booking request',
  sentNote: 'Your email app will open with the request filled in. Press send there to reach us.',
  scrollHint: 'Swipe sideways to see the whole hall.',
  operatorTitle: 'Stall operator',
  operatorHint: 'The person who will run the stall with you. Gets the staff food coupon.',
  shareTitle: 'Share this stall',
  shareLabel: 'I am open to sharing this stall with another delegate',
  shareNote: (surcharge: string, total: string) =>
    `Sharing adds ${surcharge}, so you pay ${total} in full to book the stall. If another delegate agrees to share it, they pay their share directly to you. That arrangement is between the two of you, not the organisers.`,
};

export const OPERATOR_FIELDS = [
  { name: 'operatorName', label: 'Operator name', type: 'text', autoComplete: 'off' },
  { name: 'operatorPhone', label: 'Operator phone', type: 'tel', autoComplete: 'off' },
] as const;

export const STALL_FIELDS = [
  { name: 'name', label: 'Full name', type: 'text', autoComplete: 'name' },
  { name: 'company', label: 'Business name', type: 'text', autoComplete: 'organization' },
  { name: 'chapter', label: 'BBB chapter', type: 'text', autoComplete: 'off' },
  { name: 'phone', label: 'Phone', type: 'tel', autoComplete: 'tel' },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
  { name: 'category', label: 'What will you display or sell?', type: 'text', autoComplete: 'off' },
] as const;
