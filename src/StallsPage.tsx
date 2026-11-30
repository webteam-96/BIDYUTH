import { useState } from 'react';
import { UI } from './data/event';
import {
  BOOKED, CORNERS, HALL, HAND_WASH, KINDS, LANDMARKS, OPERATOR_FIELDS, STALL_EMAIL, STALL_FIELDS, STALL_INCLUDES, STALLS, STALLS_PAGE as P,
  SHARE_SURCHARGE, stallPrice, type Stall,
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
const describe = (s: Stall) => `${KINDS[s.kind].label}, ${KINDS[s.kind].size}${CORNERS.includes(s.id) ? `, ${P.corner.toLowerCase()}` : ''}`;

function tone(s: Stall, selected: boolean, booked: boolean) {
  if (booked || s.disabled) return 'cursor-not-allowed bg-ink/15 text-ink/50 line-through';
  if (selected) return 'bg-secondary text-bg';
  if (CORNERS.includes(s.id)) return 'bg-secondary-2 hover:bg-secondary hover:text-bg';
  // light tints of the hall layout PDF's blue/green, with dark borders in the same hue
  return s.kind === 'blue' ? 'bg-[#DCE1FF] !border-[#0000B3] hover:bg-secondary hover:text-bg' : 'bg-[#D6F5D6] !border-[#007A00] hover:bg-secondary hover:text-bg';
}

function Plan({ selected, onPick }: { selected: Stall | null; onPick: (s: Stall) => void }) {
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
          const booked = BOOKED.includes(s.id);
          const isSel = selected?.id === s.id;
          return (
            <button
              key={s.id}
              type="button"
              disabled={booked || s.disabled}
              aria-pressed={isSel}
              aria-label={`Stall ${s.id}: ${s.disabled ? 'not open for booking' : booked ? P.legend.booked : `${describe(s)}, ${rupees(stallPrice(s))}`}`}
              onClick={() => onPick(s)}
              className={`mono absolute flex items-center justify-center border border-ink text-label font-bold transition-colors focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${tone(s, isSel, booked)}`}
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
    ['bg-secondary-2', P.legend.corner],
    ['bg-secondary', P.legend.selected],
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

function Details({ stall, share, setShare }: { stall: Stall | null; share: boolean; setShare: (v: boolean) => void }) {
  const [sent, setSent] = useState(false);
  if (!stall) {
    return (
      <div className="rounded-[28px] border-2 border-dashed border-ink/40 p-6 md:p-8">
        <p className="display text-display-xs">{P.emptyTitle}</p>
        <p className="mt-2 text-body opacity-80">{P.emptyBody}</p>
      </div>
    );
  }
  const k = KINDS[stall.kind];
  const corner = CORNERS.includes(stall.id);
  const price = stallPrice(stall, share);

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const lines = [
      `Stall: ${stall.id} (${describe(stall)})`,
      `Price: ${rupees(price)} incl. GST`,
      '',
      ...[...STALL_FIELDS, ...OPERATOR_FIELDS].map((f) => `${f.label}: ${String(data.get(f.name) ?? '').trim()}`),
      `Open to sharing: ${share ? `Yes (includes ${rupees(SHARE_SURCHARGE)} sharing charge; sharer pays the booker directly)` : 'No'}`,
      `Message: ${String(data.get('message') ?? '').trim()}`,
    ];
    const subject = `Stall booking request: Stall ${stall.id}`;
    window.location.href = `mailto:${STALL_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`;
    setSent(true);
  };

  return (
    <div className="rounded-[28px] border-2 border-ink bg-bg-alt p-6 md:p-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="mono text-label opacity-70">{k.label}</p>
          <p className="display text-display-md">{stall.id}</p>
        </div>
        {corner && <span className="sticker rotate-3 bg-secondary-2">{P.corner}</span>}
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
            {corner && <span className="block text-label font-normal opacity-70">Base {rupees(k.price)} + 25%</span>}
            {share && <span className="block text-label font-normal opacity-70">Incl. {rupees(SHARE_SURCHARGE)} sharing</span>}
          </dd>
        </div>
      </dl>
      <ul className="mt-4 flex flex-col gap-1 text-body opacity-80">
        {STALL_INCLUDES.map((t) => <li key={t}>{t}</li>)}
      </ul>

      <form id="stall-form" onSubmit={submit} className="mt-8 flex flex-col gap-4 border-t-2 border-ink pt-6">
        <h2 className="display text-display-xs">{P.formTitle}</h2>
        {STALL_FIELDS.map((f) => (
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
        ))}
        <fieldset className="mt-2 flex flex-col gap-4">
          <legend className="display mb-1 text-display-xs">{P.operatorTitle}</legend>
          <p className="text-body opacity-80">{P.operatorHint}</p>
          {OPERATOR_FIELDS.map((f) => (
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
          ))}
        </fieldset>
        <fieldset className="mt-2 flex flex-col gap-3">
          <legend className="display mb-1 text-display-xs">{P.shareTitle}</legend>
          <label className="flex min-h-11 cursor-pointer items-center gap-3">
            <input type="checkbox" name="share" checked={share} onChange={(e) => setShare(e.target.checked)} className="h-5 w-5 shrink-0 accent-[var(--secondary)]" />
            <span className="text-body">{P.shareLabel}</span>
          </label>
          {share && <p className="rounded-xl bg-secondary-2 p-4 text-body">{P.shareNote(rupees(SHARE_SURCHARGE), rupees(price))}</p>}
        </fieldset>
        <label className="flex flex-col gap-1">
          <span className="mono text-label font-bold">Message (optional)</span>
          <textarea name="message" rows={3} maxLength={1000} className="rounded-xl border-2 border-ink bg-bg px-3 py-2 text-body focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary" />
        </label>
        <button type="submit" className="mono mt-2 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-secondary px-6 text-label font-bold text-bg transition-colors hover:bg-ink">
          {P.submit} <Bolt className="h-4 w-4" />
        </button>
        <p role="status" className="text-body opacity-80">{sent ? P.sentNote : ''}</p>
      </form>
    </div>
  );
}

export function StallsPage() {
  const [selected, setSelected] = useState<Stall | null>(null);
  const [share, setShare] = useState(false);
  const pick = (s: Stall) => { setSelected(s); setShare(false); };
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[130] focus:rounded-full focus:bg-secondary focus:text-bg focus:px-4 focus:py-2">
        {UI.skip}
      </a>
      <Nav onHome={false} />

      <main id="main" className="px-4 pb-28 pt-32 md:px-8 lg:pb-24 lg:pt-40">
        <div className="mx-auto max-w-[1400px]">
          <SectionLabel label={P.label} className="mb-8" />
          <h1 className="display text-display-md">
            {P.title} <span className="serif">{P.titleAccent}</span>
          </h1>
          <p className="mt-6 max-w-[60ch] text-lead">{P.intro}</p>

          <div className="mt-12 grid gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
            <section aria-label={P.planLabel} className="min-w-0">
              <Legend />
              <Plan selected={selected} onPick={pick} />
            </section>
            <section aria-live="polite" className="lg:sticky lg:top-28 lg:self-start">
              <Details key={selected?.id ?? 'none'} stall={selected} share={share} setShare={setShare} />
            </section>
          </div>
        </div>
      </main>

      {/* phones: the details sit below the plan, so a bar points to them */}
      {selected && (
        <div className="fixed inset-x-3 bottom-3 z-[60] flex items-center justify-between gap-3 rounded-full border-2 border-ink bg-bg py-1.5 pl-5 pr-1.5 lg:hidden">
          <span className="mono text-label font-bold">Stall {selected.id} · {rupees(stallPrice(selected, share))}</span>
          <a href="#stall-form" className="mono inline-flex min-h-11 items-center rounded-full bg-secondary px-4 text-label font-bold text-bg">Continue</a>
        </div>
      )}

      <Footer onHome={false} />
      <div className="grain" aria-hidden="true" />
    </>
  );
}
