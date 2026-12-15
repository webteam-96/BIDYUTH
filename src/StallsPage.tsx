import { useEffect, useState } from 'react';
// embedded (not a link) so Razorpay shows Bidyuth's mark instead of the shared merchant account's logo, on localhost too
import checkoutLogo from './assets/bidyuth-mark-256.png?inline';
import { REGISTRATION_PAUSE, STALLS_OPEN_AT, UI, URLS } from './data/event';
import { useOpenAt, useRegistrationPaused } from './hooks/useOpenAt';
import { ComingSoon } from './components/ComingSoon';
import {
  BOOKED, HALL, HAND_WASH, KINDS, LANDMARKS, OPERATOR_FIELDS, SHARE_OPERATOR_FIELDS, REGISTERED_FIELDS, REGISTRANT_CHECK_URL, STALL_API,
  PAYMENTS_OPEN, STALL_INCLUDES, STALLS, STALLS_PAGE as P, SHARE_SURCHARGE, isPremium, platformFee, registrantValue, stallPrice,
  type Registrant, type Stall,
} from './data/stalls';
import { SectionLabel } from './components/SplitText';
import { Bolt } from './components/MagneticButton';
import { Nav } from './components/Nav';
import { Footer } from './sections/Footer';


const pct = (v: number, of: number) => `${(v / of) * 100}%`;
const box = (b: { x: number; y: number; w: number; h: number }) => ({
  left: pct(b.x - HALL.x, HALL.w),
  top: pct(b.y - HALL.y, HALL.h),
  width: pct(b.w, HALL.w),
  height: pct(b.h, HALL.h),
});
const rupees = (n: number) => `₹${n.toLocaleString('en-IN')}`;
const describe = (s: Stall) => `${isPremium(s) ? `${P.premium} ` : ''}${KINDS[s.kind].label}, ${KINDS[s.kind].size}`;

function tone(s: Stall, selected: boolean, booked: boolean, held: boolean) {
  if (booked || s.disabled) return 'cursor-not-allowed bg-ink/15 text-ink/50 line-through';
  if (selected) return 'bg-secondary text-bg';
  if (held) return 'cursor-not-allowed bg-ink/5 text-ink/40';
  if (isPremium(s)) return 'bg-secondary-2 hover:bg-secondary hover:text-bg';
  // light tints of the hall layout PDF's blue/green, with dark borders in the same hue
  return s.kind === 'blue' ? 'bg-[#DCE1FF] !border-[#0000B3] hover:bg-secondary hover:text-bg' : 'bg-[#D6F5D6] !border-[#007A00] hover:bg-secondary hover:text-bg';
}

function Plan({ selected, onPick, booked, held }: { selected: Stall | null; onPick: (s: Stall) => void; booked: string[]; held: string[] }) {
  return (
    <div className="overflow-x-auto pb-2">
      <p className="mono mb-3 text-label opacity-70 sm:hidden">{P.scrollHint}</p>
      <div
        role="group"
        aria-label={P.planLabel}
        className="relative mx-auto min-w-[520px] max-w-[620px] border-2 border-ink bg-bg"
        style={{ aspectRatio: `${HALL.w} / ${HALL.h}` }}
      >
        {LANDMARKS.map((l) => (
          <div
            key={l.label}
            className={`absolute bg-bg ${l.side === 'bottom' ? '-bottom-[2px] h-[2px]' : 'w-[2px]'} ${l.side === 'left' ? '-left-[2px]' : ''} ${l.side === 'right' ? '-right-[2px]' : ''}`}
            style={l.side === 'bottom' ? { left: pct(l.x - HALL.x, HALL.w), width: pct(l.w, HALL.w) } : { top: pct(l.y - HALL.y, HALL.h), height: pct(l.h, HALL.h) }}
          >
            <span
              className={`mono absolute whitespace-nowrap text-label font-bold text-secondary ${
                l.side === 'bottom' ? 'bottom-1 left-1/2 -translate-x-1/2' : l.side === 'left' ? 'left-2 top-1/2 -translate-y-1/2' : 'right-2 top-1/2 -translate-y-1/2'
              }`}
            >
              {l.label}
            </span>
          </div>
        ))}
        <div className="mono absolute flex items-center justify-center border border-dashed border-ink/50 text-label opacity-70" style={box(HAND_WASH)}>
          {HAND_WASH.label}
        </div>
        {STALLS.map((s) => {
          const isBooked = booked.includes(s.id);
          const isSel = selected?.id === s.id;
          const isHeld = !isSel && !isBooked && held.includes(s.id);
          return (
            <button
              key={s.id}
              type="button"
              disabled={isBooked || isHeld || s.disabled}
              aria-pressed={isSel}
              aria-label={`Stall ${s.id}: ${s.disabled ? 'not open for booking' : isBooked ? P.legend.booked : isHeld ? P.legend.held : `${describe(s)}, ${rupees(stallPrice(s))}`}`}
              onClick={() => onPick(s)}
              className={`mono absolute flex items-center justify-center border border-ink text-label font-bold transition-colors focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${tone(s, isSel, isBooked, isHeld)}`}
              style={box(s)}
            >
              {s.disabled ? '' : s.id}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Legend() {
  const items = [
    ['bg-[#DCE1FF] !border-[#0000B3]', `${KINDS.blue.label} ${KINDS.blue.size}`],
    ['bg-[#D6F5D6] !border-[#007A00]', `${KINDS.green.label} ${KINDS.green.size}`],
    ['bg-secondary-2', P.legend.premium],
    ['bg-secondary', P.legend.selected],
    ['bg-ink/5', P.legend.held],
    ['bg-ink/15', P.legend.booked],
  ];
  return (
    <ul className="mb-6 flex flex-wrap gap-x-5 gap-y-2">
      {items.map(([c, t]) => (
        <li key={t} className="mono flex items-center gap-2 text-label">
          <span className={`inline-block h-4 w-4 border border-ink ${c}`} aria-hidden="true" />
          {t}
        </li>
      ))}
    </ul>
  );
}

const FIELD = 'min-h-11 rounded-xl border-2 border-ink bg-bg px-3 text-body focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary';

/** null = not a paid registrant; throws with a message the visitor can read. */
async function checkRegistrant(phone: string): Promise<Registrant | null> {
  let res: Response;
  try {
    res = await fetch(REGISTRANT_CHECK_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phone }) });
  } catch {
    throw new Error(P.check.failed);
  }
  if (res.status === 429) throw new Error(P.check.tooMany);
  if (!res.ok) throw new Error(P.check.failed);
  const d = await res.json();
  return d.registered ? { phone, name: d.name ?? '', email: d.email ?? '', fields: d.fields ?? {}, stall: d.stall ?? undefined } : null;
}

/** POST JSON to kaizen-events; throws with the server's message (or `fallback`) on failure. */
async function postJson<T>(url: string, body: unknown, fallback: string): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  } catch {
    throw new Error(fallback);
  }
  if (res.status === 429) throw new Error(P.check.tooMany);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(typeof data.detail === 'string' ? data.detail : fallback);
  return data as T;
}

interface RazorpayCheckout { open(): void }
declare global {
  interface Window { Razorpay?: new (options: object) => RazorpayCheckout }
}

// Razorpay's checkout script loads only when someone actually pays.
let razorpayScript: Promise<void> | null = null;
const loadRazorpay = () =>
  (razorpayScript ??= new Promise<void>((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload = () => resolve();
    s.onerror = () => { razorpayScript = null; s.remove(); reject(new Error(P.pay.scriptFailed)); };
    document.head.appendChild(s);
  }));

interface StallOrder { order_id: string; amount: number; currency: string; key_id: string; name: string; email: string; phone: string }
interface StallVerify { status: 'paid' | 'refunded' | 'conflict'; payment_id: string }
interface RazorpaySuccess { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }

type HoldState = 'holding' | 'held' | null;

type PayState = 'idle' | 'starting' | 'paying' | 'verifying' | { paid: string } | { error: string };

type CheckState = 'idle' | 'checking' | 'missing' | { error: string };

function RegistrantCheck({ onFound }: { onFound: (r: Registrant) => void }) {
  const paused = useRegistrationPaused();
  const [state, setState] = useState<CheckState>('idle');

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const phone = String(new FormData(e.currentTarget).get('regPhone') ?? '').trim();
    if (phone.replace(/\D/g, '').length < 10) return setState({ error: P.check.invalid });
    setState('checking');
    try {
      const person = await checkRegistrant(phone);
      if (person) onFound(person);
      else setState('missing');
    } catch (err) {
      setState({ error: err instanceof Error ? err.message : P.check.failed });
    }
  };

  return (
    <form id="stall-form" onSubmit={submit} className="mt-8 flex flex-col gap-4 border-t-2 border-ink pt-6">
      <h2 className="display text-display-xs">{P.check.title}</h2>
      <p className="text-body opacity-80">{P.check.hint}</p>
      <label className="flex flex-col gap-1">
        <span className="mono text-label font-bold">{P.check.label}</span>
        <input
          name="regPhone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          required
          maxLength={20}
          onChange={() => state !== 'idle' && state !== 'checking' && setState('idle')}
          className={FIELD}
        />
      </label>
      <button
        type="submit"
        disabled={state === 'checking'}
        className="mono inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-secondary px-6 text-label font-bold text-bg transition-colors hover:bg-ink disabled:cursor-wait disabled:opacity-60"
      >
        {P.check.submit} <Bolt className="h-4 w-4" />
      </button>
      <div role="status" aria-live="polite">
        {state === 'checking' && (
          <div aria-label={P.check.checking} className="flex flex-col gap-2">
            {[0, 1, 2].map((i) => <div key={i} className="h-11 animate-pulse rounded-xl bg-ink/10 motion-reduce:animate-none" />)}
          </div>
        )}
        {state === 'missing' && (
          <div className="flex flex-col items-start gap-3 rounded-xl bg-secondary-2 p-4">
            <p className="text-body font-bold">{P.check.missing}</p>
            <a href={paused ? undefined : URLS.REGISTRATION_URL} aria-disabled={paused || undefined} target="_blank" rel="noopener noreferrer" className="mono inline-flex min-h-11 items-center rounded-full border-2 border-ink bg-ink px-5 text-label font-bold text-bg transition-colors hover:bg-secondary">
              {paused ? REGISTRATION_PAUSE.cta : `${P.check.registerCta} →`}
            </a>
          </div>
        )}
        {typeof state === 'object' && <p className="rounded-xl bg-secondary-2 p-4 text-body">{state.error}</p>}
      </div>
    </form>
  );
}

/** Finds the delegate sharing the stall; must be a paid registrant too, and not the booker. */
function PartnerCheck({ booker, partner, setPartner }: { booker: Registrant; partner: Registrant | null; setPartner: (r: Registrant | null) => void }) {
  const [phone, setPhone] = useState('');
  const [state, setState] = useState<CheckState>('idle');
  const digits = (v: string) => v.replace(/\D/g, '').slice(-10);

  const check = async () => {
    if (digits(phone).length < 10) return setState({ error: P.check.invalid });
    if (digits(phone) === digits(booker.phone)) return setState({ error: P.partner.self });
    setState('checking');
    try {
      const found = await checkRegistrant(phone);
      if (found) { setPartner(found); setState('idle'); } else setState('missing');
    } catch (err) {
      setState({ error: err instanceof Error ? err.message : P.check.failed });
    }
  };

  if (partner) {
    return (
      <div className="rounded-2xl border-2 border-ink bg-bg p-4">
        <p className="mono mb-3 text-label opacity-70">{P.partner.found} · {partner.phone}</p>
        <dl className="grid gap-x-4 gap-y-2 sm:grid-cols-[auto_1fr]">
          {REGISTERED_FIELDS.map((f) => (
            <div key={f.label} className="contents">
              <dt className="mono text-label font-bold">{f.label}</dt>
              <dd className="break-words text-body">{registrantValue(partner, f.from) || '-'}</dd>
            </div>
          ))}
        </dl>
        <button type="button" onClick={() => { setPartner(null); setPhone(''); }} className="mono mt-3 min-h-11 text-label font-bold underline underline-offset-4 hover:text-secondary">
          {P.partner.change}
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <label className="flex flex-col gap-1">
        <span className="mono text-label font-bold">{P.partner.label}</span>
        <input
          type="tel"
          inputMode="tel"
          autoComplete="off"
          maxLength={20}
          value={phone}
          onChange={(e) => { setPhone(e.target.value); if (state !== 'checking') setState('idle'); }}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); check(); } }}
          className={FIELD}
        />
      </label>
      <button
        type="button"
        onClick={check}
        disabled={state === 'checking'}
        className="mono inline-flex min-h-11 items-center justify-center rounded-full border-2 border-ink px-5 text-label font-bold transition-colors hover:bg-ink hover:text-bg disabled:cursor-wait disabled:opacity-60"
      >
        {P.partner.submit}
      </button>
      <div role="status" aria-live="polite">
        {state === 'checking' && <div aria-label={P.check.checking} className="h-11 animate-pulse rounded-xl bg-ink/10 motion-reduce:animate-none" />}
        {state === 'missing' && <p className="rounded-xl bg-secondary-2 p-4 text-body">{P.partner.missing}</p>}
        {typeof state === 'object' && <p className="rounded-xl bg-secondary-2 p-4 text-body">{state.error}</p>}
      </div>
    </div>
  );
}

function OperatorInputs({ fields }: { fields: typeof OPERATOR_FIELDS | typeof SHARE_OPERATOR_FIELDS }) {
  return fields.map((f) => (
    <label key={f.name} className="flex flex-col gap-1">
      <span className="mono text-label font-bold">{f.label}</span>
      <input
        name={f.name}
        type={f.type}
        autoComplete={f.autoComplete}
        required
        maxLength={120}
        className="min-h-11 rounded-xl border-2 border-ink bg-bg px-3 text-body focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
      />
    </label>
  ));
}

function Details({ stall, share, setShare, person, setPerson, onBooked, hold, notice }: {
  stall: Stall | null; share: boolean; setShare: (v: boolean) => void; person: Registrant | null; setPerson: (r: Registrant | null) => void;
  onBooked: (id: string) => void; hold: HoldState; notice: string;
}) {
  const [pay, setPay] = useState<PayState>('idle');
  const [partner, setPartner] = useState<Registrant | null>(null);
  if (!stall) {
    return (
      <div className="rounded-[28px] border-2 border-dashed border-ink/40 p-6 md:p-8">
        {notice && <p className="mb-4 rounded-xl bg-secondary-2 p-4 text-body" role="alert">{notice}</p>}
        <p className="display text-display-xs">{P.emptyTitle}</p>
        <p className="mt-2 text-body opacity-80">{P.emptyBody}</p>
      </div>
    );
  }
  const k = KINDS[stall.kind];
  const price = stallPrice(stall, share);
  const fee = platformFee(price);
  const total = price + fee;
  const busy = pay === 'starting' || pay === 'paying' || pay === 'verifying';

  // Server creates the Route order (and re-checks registration, price and availability);
  // Razorpay checkout takes the money; the server verifies the signature and books the stall.
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!PAYMENTS_OPEN || !person || busy || hold !== 'held') return;
    if (share && !partner) return setPay({ error: P.partner.required });
    const data = new FormData(e.currentTarget);
    const v = (name: string) => String(data.get(name) ?? '').trim();
    setPay('starting');
    try {
      await loadRazorpay();
      const order = await postJson<StallOrder>(`${STALL_API}/order`, {
        phone: person.phone, stall_id: stall.id, share, share_phone: share ? partner?.phone : undefined,
        operator_name: v('operatorName'), operator_phone: v('operatorPhone'),
        share_operator_name: share ? v('shareOperatorName') : undefined, share_operator_phone: share ? v('shareOperatorPhone') : undefined,
      }, P.pay.failed);
      if (!window.Razorpay) throw new Error(P.pay.scriptFailed);

      const checkout = new window.Razorpay({
        key: order.key_id,
        order_id: order.order_id,
        amount: order.amount,
        currency: order.currency,
        name: 'Bidyuth 2027',
        description: `Stall ${stall.id}`,
        image: checkoutLogo,
        prefill: { name: order.name, email: order.email, contact: order.phone },
        theme: { color: '#00615E' }, // Bidyuth logo teal
        // inside the server's 10-minute hold (restarted on Pay), so the window can't be paid after it lapses
        timeout: 480,
        handler: async (r: RazorpaySuccess) => {
          setPay('verifying');
          try {
            const res = await postJson<StallVerify>(`${STALL_API}/verify`, r, P.pay.unconfirmed(r.razorpay_payment_id));
            if (res.status === 'paid') { setPay({ paid: res.payment_id }); onBooked(stall.id); setPerson({ ...person, stall: stall.id }); }
            else { setPay({ error: res.status === 'refunded' ? P.pay.refunded : P.pay.conflict }); onBooked(stall.id); }
          } catch {
            setPay({ error: P.pay.unconfirmed(r.razorpay_payment_id) });
          }
        },
        modal: { ondismiss: () => setPay((s) => (s === 'paying' ? { error: P.pay.cancelled } : s)) },
      });
      setPay('paying');
      checkout.open();
    } catch (err) {
      setPay({ error: err instanceof Error ? err.message : P.pay.failed });
    }
  };

  if (typeof pay === 'object' && 'paid' in pay) {
    return (
      <div className="rounded-[28px] border-2 border-ink bg-bg-alt p-6 md:p-8" role="status">
        <Bolt className="h-8 w-8 text-secondary" />
        <p className="display mt-4 text-display-md">{P.pay.paidTitle}</p>
        <p className="mt-3 text-body">{P.pay.paidBody(stall.id, rupees(total))}</p>
        <p className="mono mt-4 text-label opacity-70">{P.pay.paymentRef}</p>
        <p className="break-all font-bold">{pay.paid}</p>
      </div>
    );
  }

  return (
    <div className="rounded-[28px] border-2 border-ink bg-bg-alt p-6 md:p-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="mono text-label opacity-70">{isPremium(stall) ? `${P.premium} ${k.label.toLowerCase()}` : k.label}</p>
          <p className="display text-display-md">{stall.id}</p>
        </div>
      </div>
      <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border-2 border-ink bg-ink">
        <div className="bg-bg p-4">
          <dt className="mono text-label opacity-70">Size</dt>
          <dd className="font-bold">{k.size}</dd>
        </div>
        <div className="bg-bg p-4">
          <dt className="mono text-label opacity-70">Price</dt>
          <dd className="font-bold tabular-nums">
            {rupees(price)}
            <span className="block text-label font-normal opacity-70">+ {P.pay.feeLabel}</span>
          </dd>
        </div>
      </dl>
      <ul className="mt-4 flex flex-col gap-1 text-body opacity-80">
        {STALL_INCLUDES.map((t) => <li key={t}>{t}</li>)}
      </ul>

      {!person ? <RegistrantCheck onFound={setPerson} /> : person.stall ? (
        <div className="mt-8 flex flex-col items-start gap-3 border-t-2 border-ink pt-6" role="status">
          <p className="rounded-xl bg-secondary-2 p-4 text-body font-bold">{P.check.owned(person.stall)}</p>
          <button type="button" onClick={() => setPerson(null)} className="mono min-h-11 text-label font-bold underline underline-offset-4 hover:text-secondary">
            {P.check.change}
          </button>
        </div>
      ) : (
      <form id="stall-form" onSubmit={submit} className="mt-8 flex flex-col gap-4 border-t-2 border-ink pt-6">
        <h2 className="display text-display-xs">{P.formTitle}</h2>
        <p className="rounded-xl bg-secondary-2 p-4 text-body font-bold" role="status">{hold === 'held' ? P.held : P.holding}</p>
        <div className="rounded-2xl border-2 border-ink bg-bg p-4">
          <p className="mono mb-3 text-label opacity-70">{P.check.found} · {person.phone}</p>
          <dl className="grid gap-x-4 gap-y-2 sm:grid-cols-[auto_1fr]">
            {REGISTERED_FIELDS.map((f) => (
              <div key={f.label} className="contents">
                <dt className="mono text-label font-bold">{f.label}</dt>
                <dd className="break-words text-body">{registrantValue(person, f.from) || '-'}</dd>
              </div>
            ))}
          </dl>
          <button type="button" onClick={() => setPerson(null)} className="mono mt-3 min-h-11 text-label font-bold underline underline-offset-4 hover:text-secondary">
            {P.check.change}
          </button>
        </div>
        <fieldset className="mt-2 flex flex-col gap-4">
          <legend className="display mb-1 text-display-xs">{P.operatorTitle}</legend>
          <p className="text-body opacity-80">{P.operatorHint}</p>
          <OperatorInputs fields={OPERATOR_FIELDS} />
        </fieldset>
        <fieldset className="mt-2 flex flex-col gap-3">
          <legend className="display mb-1 text-display-xs">{P.shareTitle}</legend>
          <label className="flex min-h-11 cursor-pointer items-center gap-3">
            <input type="checkbox" name="share" checked={share} onChange={(e) => { setShare(e.target.checked); if (!e.target.checked) setPartner(null); }} className="h-5 w-5 shrink-0 accent-[var(--secondary)]" />
            <span className="text-body">{P.shareLabel}</span>
          </label>
          {share && <p className="rounded-xl bg-secondary-2 p-4 text-body">{P.shareNote(rupees(SHARE_SURCHARGE), rupees(price))}</p>}
          {share && <PartnerCheck booker={person} partner={partner} setPartner={setPartner} />}
        </fieldset>
        {share && partner && (
          <fieldset className="mt-2 flex flex-col gap-4">
            <legend className="display mb-1 text-display-xs">{P.partner.operatorTitle}</legend>
            <p className="text-body opacity-80">{P.partner.operatorHint}</p>
            <OperatorInputs fields={SHARE_OPERATOR_FIELDS} />
          </fieldset>
        )}
        <button
          type="submit"
          disabled={busy || !PAYMENTS_OPEN || hold !== 'held'}
          className={`mono mt-2 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-secondary px-6 text-label font-bold text-bg transition-colors hover:bg-ink disabled:opacity-60 ${PAYMENTS_OPEN ? 'disabled:cursor-wait' : 'disabled:cursor-not-allowed disabled:hover:bg-secondary'}`}
        >
          {PAYMENTS_OPEN ? <>{P.pay.button(rupees(total))} <Bolt className="h-4 w-4" /></> : P.pay.closedButton}
        </button>
        {!PAYMENTS_OPEN && <p className="rounded-xl bg-secondary-2 p-4 text-body">{P.pay.closed}</p>}
        <div role="status" aria-live="polite">
          {(pay === 'starting' || pay === 'verifying') && (
            <div className="flex flex-col gap-2">
              <p className="text-body opacity-80">{pay === 'starting' ? P.pay.starting : P.pay.verifying}</p>
              <div className="h-11 animate-pulse rounded-xl bg-ink/10 motion-reduce:animate-none" />
            </div>
          )}
          {typeof pay === 'object' && 'error' in pay && <p className="rounded-xl bg-secondary-2 p-4 text-body">{pay.error}</p>}
        </div>
      </form>
      )}
    </div>
  );
}

export function StallsPage() {
  const open = useOpenAt(STALLS_OPEN_AT);
  if (open) return <StallBooking />;
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[130] focus:rounded-full focus:bg-secondary focus:text-bg focus:px-4 focus:py-2">
        {UI.skip}
      </a>
      <Nav onHome={false} />
      <main id="main" className="px-4 pb-28 pt-32 md:px-8 lg:pb-24 lg:pt-40">
        <div className="mx-auto max-w-[1400px]">
          <SectionLabel label={P.label} className="mb-8" />
          <h1 className="display mb-12 text-display-md">
            {P.title} <span className="serif">{P.titleAccent}</span>
          </h1>
          <ComingSoon text={P.comingSoon} />
        </div>
      </main>
      <Footer onHome={false} />
      <div className="grain" aria-hidden="true" />
    </>
  );
}

function StallBooking() {
  const [selected, setSelected] = useState<Stall | null>(null);
  const [share, setShare] = useState(false);
  // kept across stall changes so a delegate only checks their number once
  const [person, setPerson] = useState<Registrant | null>(null);
  const [booked, setBooked] = useState<string[]>(BOOKED);
  const [held, setHeld] = useState<string[]>([]);
  // the count shows only once the server has answered; if it never does, the count is left out
  const [counted, setCounted] = useState<boolean | null>(null);
  const [hold, setHold] = useState<HoldState>(null);
  const [notice, setNotice] = useState('');
  const [tick, setTick] = useState(0);
  const pick = (s: Stall) => { setSelected(s); setShare(false); setNotice(''); };
  const markBooked = (id: string) => setBooked((b) => (b.includes(id) ? b : [...b, id]));

  // Paid and on-hold stalls from kaizen-events, refreshed every 30 s so a stall someone else
  // picked greys out here too. If this fails the plan still works: the server refuses a taken stall.
  useEffect(() => {
    const ctrl = new AbortController();
    const load = () =>
      fetch(`${STALL_API}/booked`, { signal: ctrl.signal })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (Array.isArray(d?.booked)) setBooked((b) => [...new Set([...b, ...d.booked])]);
          if (Array.isArray(d?.held)) setHeld(d.held);
          setCounted((c) => c || Array.isArray(d?.booked));
        })
        .catch(() => { if (!ctrl.signal.aborted) setCounted((c) => c ?? false); });
    load();
    const id = setInterval(load, 30_000);
    return () => { ctrl.abort(); clearInterval(id); };
  }, [tick]);

  // First come, first served: once a registered delegate picks a stall, the server holds it for
  // them for 10 minutes. If someone picked it first, drop the selection and say why.
  useEffect(() => {
    if (!selected || !person || person.stall) { setHold(null); return; }
    let live = true;
    setHold('holding');
    postJson(`${STALL_API}/hold`, { phone: person.phone, stall_id: selected.id }, P.holdFailed)
      .then(() => { if (live) { setHold('held'); setTick((t) => t + 1); } })
      .catch((err: Error) => { if (live) { setHold(null); setSelected(null); setNotice(err.message); setTick((t) => t + 1); } });
    return () => { live = false; };
  }, [selected, person]);
  // stalls closed to booking (sponsor-reserved) are left out of both numbers
  const open = STALLS.filter((s) => !s.disabled);
  const bookedCount = open.filter((s) => booked.includes(s.id)).length;
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[130] focus:rounded-full focus:bg-secondary focus:text-bg focus:px-4 focus:py-2">
        {UI.skip}
      </a>
      <Nav onHome={false} />

      <main id="main" className="px-4 pb-28 pt-32 md:px-8 lg:pb-24 lg:pt-40">
        <div className="mx-auto max-w-[1400px]">
          <SectionLabel label={P.label} className="mb-8" />
          <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
            <h1 className="display text-display-md">
              {P.title} <span className="serif">{P.titleAccent}</span>
            </h1>
            {counted !== false && (
              <dl className="grid w-full max-w-md shrink-0 grid-cols-2 gap-px overflow-hidden rounded-2xl border-2 border-ink bg-ink">
                {([[P.counts.booked, bookedCount], [P.counts.pending, open.length - bookedCount]] as const).map(([label, n]) => (
                  <div key={label} className="bg-bg p-4">
                    <dt className="mono text-label font-bold">{label}</dt>
                    <dd className="display mt-1 text-display-md tabular-nums">
                      {counted ? n : <span className="block h-12 w-20 animate-pulse rounded bg-ink/10 motion-reduce:animate-none" />}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
          <p className="mt-6 max-w-[60ch] text-lead">{P.intro}</p>

          <div className="mt-12 grid gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
            <section aria-label={P.planLabel} className="min-w-0">
              <Legend />
              <Plan selected={selected} onPick={pick} booked={booked} held={held} />
            </section>
            <section aria-live="polite" className="lg:sticky lg:top-28 lg:self-start">
              <Details key={selected?.id ?? 'none'} stall={selected} share={share} setShare={setShare} person={person} setPerson={setPerson} onBooked={markBooked} hold={hold} notice={notice} />
            </section>
          </div>
        </div>
      </main>

      {/* phones: the details sit below the plan, so a bar points to them */}
      {selected && (
        <div className="fixed inset-x-3 bottom-3 z-[60] flex items-center justify-between gap-3 rounded-full border-2 border-ink bg-bg py-1.5 pl-5 pr-1.5 lg:hidden">
          <span className="mono text-label font-bold">Stall {selected.id} · {rupees(stallPrice(selected, share) + platformFee(stallPrice(selected, share)))}</span>
          <a href="#stall-form" className="mono inline-flex min-h-11 items-center rounded-full bg-secondary px-4 text-label font-bold text-bg">Continue</a>
        </div>
      )}

      <Footer onHome={false} />
      <div className="grain" aria-hidden="true" />
    </>
  );
}
