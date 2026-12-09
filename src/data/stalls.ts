/**
 * Stall booking page: White Petals hall layout (from "LAYOUT WHITE PETALS.pdf", 94 stalls: 18 large, 76 standard).
 * Positions are the PDF drawing's own coordinates (hall wall = HALL box); the page scales them.
 */

import { STALLS_OPEN_AT } from './event';

/**
 * Before the stalls open the server charges demo prices so real payments can be tested (stalls.html?demo).
 * Mirrors StallBookingController; demo bookings stop counting once the stalls open.
 * shortcut: decided at page load, so a tab left open past the open time shows demo prices until reload (the server still charges the real price).
 */
export const DEMO_PRICING = Date.now() < Date.parse(STALLS_OPEN_AT);
const DEMO_PRICE = { blue: 25, green: 20 } as const;

export type StallKind = 'blue' | 'green';

export const KINDS: Record<StallKind, { label: string; size: string; price: number }> = {
  blue: { label: 'Large stall', size: '3 m × 2 m', price: 25000 },
  green: { label: 'Standard stall', size: '2 m × 2 m', price: 20000 },
};

// premium stalls cost double the base price (sharing surcharge unchanged); keep in sync with StallBookingController.PremiumStalls
export const PREMIUM = ['S8', 'S12', 'S13', 'S23', 'S24', 'S39', 'S40', 'S55', 'S56', 'S71', 'S72', 'S76', 'L4', 'L9', 'L11'];

/** Stalls already taken: add numbers here as bookings are confirmed. */
export const BOOKED: string[] = [];

export const STALL_INCLUDES = ['Price includes GST'];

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
const blueCol = (x: number, top: number, n: number): Stall[] =>
  Array.from({ length: n }, (_, i) => ({ id: '', kind: 'blue', x, y: top + i * BLUE_H, w: 53, h: BLUE_H }));
const sq = (x: number, y: number): Stall => ({ id: '', kind: 'green', x, y, w: 53, h: 53 });

// centre islands: 16 rows of 4
const islands: Stall[] = Array.from({ length: 16 }, (_, r) => {
  const y = 977 - r * 52.75;
  return [sq(317, y), sq(370, y), sq(503, y), sq(556, y)];
}).flat();

const LAYOUT: Stall[] = [
  ...blueCol(184, 102, 4),
  sq(184, 511),
  ...blueCol(184, 564, 5),
  ...blueCol(689, 100, 2),
  sq(689, 403),
  ...blueCol(689, 455, 7),
  ...Array.from({ length: 7 }, (_, i) => sq(265 + i * 52.9, 84)),
  ...islands,
  sq(176, 1066),
  sq(229, 1066),
  sq(281, 1066),
];

/**
 * Numbers come from position, so they always read in order on the plan:
 * large L1–L18 = left wall top→bottom, then right wall top→bottom;
 * standard S1–S76 = top wall row left→right (S1–S7), then each island column top→bottom, left column first
 * (S8–S71), then the left wall stall (S72), the bottom row left→right (S73–S75) and the right wall stall (S76).
 * The server (StallBookingController) accepts exactly L1–L18 and S1–S76.
 */
function numbered(layout: Stall[]): Stall[] {
  const large = layout.filter((s) => s.kind === 'blue').sort((a, b) => a.x - b.x || a.y - b.y);
  const green = layout.filter((s) => s.kind === 'green' && !s.disabled);
  const group = (s: Stall) =>
    islands.includes(s) ? 1 : s.y < HALL.y + 40 ? 0 : s.y > HALL.y + HALL.h - 80 ? 3 : s.x < HALL.x + HALL.w / 2 ? 2 : 4;
  const standard = green.sort((a, b) => group(a) - group(b) || a.x - b.x || a.y - b.y);
  const ids = new Map<Stall, string>([
    ...large.map((s, i): [Stall, string] => [s, `L${i + 1}`]),
    ...standard.map((s, i): [Stall, string] => [s, `S${i + 1}`]),
  ]);
  return layout.map((s) => ({ ...s, id: ids.get(s) ?? s.id }));
}

export const STALLS: Stall[] = numbered(LAYOUT);

/** Openings and fixtures drawn on the plan, same coordinates. */
export const LANDMARKS = [
  { label: 'Left entry', x: 168, y: 435, w: 0, h: 80, side: 'left' },
  { label: 'Opening', x: 771, y: 290, w: 0, h: 80, side: 'right' },
  { label: 'Exit', x: 410, y: 1127, w: 105, h: 0, side: 'bottom' },
] as const;
export const HAND_WASH = { label: 'Hand wash', x: 591, y: 1085, w: 150, h: 32 };

/** Added to the base price when the booker chooses to share; the platform fee is charged on the total. Server: StallBookingController.ShareSurcharge. */
export const SHARE_SURCHARGE = DEMO_PRICING ? 5 : 5000;

export const isPremium = (s: Stall) => PREMIUM.includes(s.id);
export const stallPrice = (s: Stall, share = false) =>
  (DEMO_PRICING ? DEMO_PRICE[s.kind] : KINDS[s.kind].price) * (isPremium(s) ? 2 : 1) + (share ? SHARE_SURCHARGE : 0);

export const STALLS_PAGE = {
  label: 'Stalls',
  title: 'Book your',
  titleAccent: 'stall',
  comingSoon: 'Stall booking will open here soon.',
  intro: 'Pick a stall on the hall plan to see its size and price, then send your booking request. The team confirms every booking by email.',
  planLabel: 'White Petals hall plan',
  legend: { available: 'Available', selected: 'Selected', booked: 'Booked', held: 'On hold', premium: 'Premium stall' },
  holding: 'Holding this stall for you',
  held: 'This stall is held for you for 10 minutes. Pay before then, or it is released to the next delegate.',
  holdFailed: 'We could not hold this stall. Please pick it again.',
  premium: 'Premium',
  emptyTitle: 'No stall selected',
  emptyBody: 'Tap any open stall on the plan.',
  formTitle: 'Your details',
  pay: {
    button: (total: string) => `Pay ${total}`,
    closedButton: 'Payments open soon',
    closed: 'Online stall payment is paused for now. Please check back shortly.',
    feeLabel: 'platform fees',
    starting: 'Opening secure payment',
    verifying: 'Confirming your payment. Please do not close this page.',
    paidTitle: 'Stall booked',
    paidBody: (id: string, total: string) => `Stall ${id} is yours. We received ${total}. Keep the payment reference below for your records.`,
    paymentRef: 'Payment reference',
    cancelled: 'Payment was not completed. You can try again; the stall stays held for you for 10 minutes.',
    scriptFailed: 'The payment window could not load. Check your connection and try again.',
    failed: 'We could not start the payment. Please try again.',
    refunded: 'This stall was booked by another delegate a moment before your payment went through. Your full payment has been refunded automatically; banks take 5 to 7 working days to show it.',
    conflict: 'This stall was booked by another delegate a moment before your payment went through. The organisers will refund you in full.',
    unconfirmed: (ref: string) => `Your payment went through but we could not confirm it on this page. Please do not pay again. The organisers will see your payment and contact you. Payment reference: ${ref}`,
  },
  scrollHint: 'Swipe sideways to see the whole hall.',
  check: {
    title: 'Registered delegates only',
    hint: 'Stalls are open to Bidyuth 2027 delegates. Enter the mobile number you registered with.',
    label: 'Registered mobile number',
    submit: 'Check registration',
    invalid: 'Enter a 10-digit mobile number.',
    checking: 'Checking your registration',
    missing: 'This number is not registered for Bidyuth 2027. Please register for the event first.',
    registerCta: 'Register for Bidyuth',
    failed: 'We could not reach the registration system. Please try again.',
    tooMany: 'Too many attempts. Please wait a minute and try again.',
    found: 'Registered delegate',
    change: 'Use a different number',
    owned: (id: string) => `You have already bought stall ${id}. Each delegate can book one stall.`,
  },
  operatorTitle: 'Stall operator',
  operatorHint: 'The person who will run the stall with you. Gets the staff food coupon.',
  shareTitle: 'Share this stall',
  shareLabel: 'I am open to sharing this stall with another delegate',
  shareNote: (surcharge: string, total: string) =>
    `Sharing adds ${surcharge}, so you pay ${total} in full to book the stall. Any split of the cost with the delegate you share with is between the two of you, not the organisers.`,
  partner: {
    label: 'Mobile number of the delegate sharing with you',
    submit: 'Check their registration',
    found: 'Sharing with',
    change: 'Share with someone else',
    missing: 'This number is not registered for Bidyuth 2027. They need to register for the event first.',
    self: "Enter the other delegate's number, not your own.",
    required: 'Add the registered delegate you are sharing with, or untick sharing.',
    operatorTitle: "Their stall operator",
    operatorHint: 'The person who will run the stall with the delegate sharing with you. Gets the staff food coupon.',
  },
};

export const OPERATOR_FIELDS = [
  { name: 'operatorName', label: 'Operator name', type: 'text', autoComplete: 'off' },
  { name: 'operatorPhone', label: 'Operator phone', type: 'tel', autoComplete: 'off' },
] as const;

/** The sharing delegate's own stall operator; sent only when the stall is shared. */
export const SHARE_OPERATOR_FIELDS = [
  { name: 'shareOperatorName', label: 'Operator name', type: 'text', autoComplete: 'off' },
  { name: 'shareOperatorPhone', label: 'Operator phone', type: 'tel', autoComplete: 'off' },
] as const;

/** Only delegates with a paid Bidyuth registration can book; this kaizen-events endpoint confirms the phone. */
export const REGISTRANT_CHECK_URL = 'https://events.yatrimitra.com/api/api/public/campaigns/bbb-bidyuth-2027/registrant-check';

/**
 * kaizen-events stall payment endpoints (order, verify, booked). The server prices the stall itself
 * and splits the Razorpay payment: the stall price to the event, the platform fee to Kaizen.
 */
export const STALL_API = 'https://events.yatrimitra.com/api/api/public/campaigns/bbb-bidyuth-2027/stalls';

/** Frontend switch for stall payments: false hides the Pay action (the server endpoints stay up). */
export const PAYMENTS_OPEN = true;

/** Shown to the delegate only; the server charges its own copy (StallBookingController.PlatformFeePercent). */
export const PLATFORM_FEE_PERCENT = 3.04;
export const platformFee = (base: number) => Math.round(base * PLATFORM_FEE_PERCENT) / 100;

export interface Registrant {
  phone: string;
  name: string;
  email: string;
  /** answers keyed by the registration form's labels */
  fields: Record<string, string>;
  /** the stall this delegate already paid for; one stall per delegate */
  stall?: string;
}

/** Registration details shown on the booking and sent with the request. `from` = form label, or name/email. */
export const REGISTERED_FIELDS = [
  { label: 'Full name', from: 'name' },
  { label: 'Email', from: 'email' },
  { label: 'Business category', from: 'Business Category' },
  { label: 'CCT', from: 'Select CCT' },
  { label: 'BBB chapter', from: 'Chapter Name' },
] as const;

export const registrantValue = (r: Registrant, from: string) =>
  from === 'name' ? r.name : from === 'email' ? r.email : (r.fields[from] ?? '');
