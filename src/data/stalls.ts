/**
 * Stall booking page: White Petals hall layout (from "LAYOUT WHITE PETALS.pdf", 94 stalls: 18 large, 76 standard).
 * Positions are the PDF drawing's own coordinates (hall wall = HALL box); the page scales them.
 */


export type StallKind = 'blue' | 'green';

export const KINDS: Record<StallKind, { label: string; size: string; price: number }> = {
  blue: { label: 'Large stall', size: '3 m × 2 m', price: 25000 },
  green: { label: 'Standard stall', size: '2 m × 2 m', price: 20000 },
};

/** Corner premium on the base price. */
export const CORNER_PREMIUM = 0.25;
// corners confirmed by the committee; keep in sync with StallBookingController.CornerStalls
export const CORNERS = ['S8', 'S9', 'S10', 'S11', 'S28', 'S33', 'S70', 'S71', 'S72', 'S73', 'L4', 'L11'];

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
 * standard S1–S76 = row by row from the top, left→right (a wall stall joins the row level with it).
 * The server (StallBookingController) accepts exactly L1–L18 and S1–S76.
 */
function numbered(layout: Stall[]): Stall[] {
  const large = layout.filter((s) => s.kind === 'blue').sort((a, b) => a.x - b.x || a.y - b.y);
  const standard = layout.filter((s) => s.kind === 'green' && !s.disabled).sort((a, b) => a.y - b.y);
  // group into rows: a stall more than 20 units below the row's first stall starts a new row
  let row = 0, rowTop = -Infinity;
  const rowOf = new Map<Stall, number>();
  for (const s of standard) { if (s.y - rowTop > 20) { row++; rowTop = s.y; } rowOf.set(s, row); }
  standard.sort((a, b) => rowOf.get(a)! - rowOf.get(b)! || a.x - b.x);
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

/**
 * Stall sharing is hidden for now. The online payment does not charge the sharing surcharge,
 * so turning this back on also needs the server price (StallBookingController) to include it.
 */
export const SHARE_ENABLED = false;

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
  pay: {
    button: (total: string) => `Pay ${total}`,
    feeLabel: 'platform fees',
    starting: 'Opening secure payment',
    verifying: 'Confirming your payment. Please do not close this page.',
    paidTitle: 'Stall booked',
    paidBody: (id: string, total: string) => `Stall ${id} is yours. We received ${total}. Keep the payment reference below for your records.`,
    paymentRef: 'Payment reference',
    cancelled: 'Payment was not completed. You can try again; the stall stays held for you for 30 minutes.',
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
  },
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

/** Typed by the booker; the rest of their details come from their event registration. */
export const STALL_FIELDS = [
  { name: 'company', label: 'Business name', type: 'text', autoComplete: 'organization' },
  { name: 'category', label: 'What will you display or sell?', type: 'text', autoComplete: 'off' },
] as const;

/** Only delegates with a paid Bidyuth registration can book; this kaizen-events endpoint confirms the phone. */
export const REGISTRANT_CHECK_URL = 'https://events.yatrimitra.com/api/api/public/campaigns/bbb-bidyuth-2027/registrant-check';

/**
 * kaizen-events stall payment endpoints (order, verify, booked). The server prices the stall itself
 * and splits the Razorpay payment: the stall price to the event, the platform fee to Kaizen.
 */
export const STALL_API = 'https://events.yatrimitra.com/api/api/public/campaigns/bbb-bidyuth-2027/stalls';

/** Shown to the delegate only; the server charges its own copy (StallBookingController.PlatformFeePercent). */
export const PLATFORM_FEE_PERCENT = 3.04;
export const platformFee = (base: number) => Math.round(base * PLATFORM_FEE_PERCENT) / 100;

export interface Registrant {
  phone: string;
  name: string;
  email: string;
  /** answers keyed by the registration form's labels */
  fields: Record<string, string>;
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
