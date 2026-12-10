import { useCallback, useEffect, useMemo, useState } from 'react';
import { Bolt } from './components/MagneticButton';

/**
 * Staff admin for the Bidyuth site. Sign-in uses kaizen-events accounts; the token stays in this
 * tab's sessionStorage, and kaizen-events decides what each account may see.
 */
const API = 'https://events.yatrimitra.com/api/api';
const EVENT_SLUG = 'bbb-bidyuth-2027';
const TOKEN_KEY = 'bidyuth-admin-token';

/** Admin sections. Add one entry (and its view below) for each new area. */
const SECTIONS = [{ key: 'stalls', label: 'Stalls' }] as const;
type SectionKey = (typeof SECTIONS)[number]['key'];

const FIELD = 'min-h-11 rounded-xl border-2 border-ink bg-bg px-3 text-body focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary';
const rupees = (n: number) => `₹${n.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

const readToken = () => { try { return sessionStorage.getItem(TOKEN_KEY); } catch { return null; } };
const saveToken = (t: string | null) => {
  try { if (t) sessionStorage.setItem(TOKEN_KEY, t); else sessionStorage.removeItem(TOKEN_KEY); } catch { /* storage blocked: stay signed in for this page view only */ }
};

class Unauthorized extends Error {}

async function apiGet<T>(path: string, token: string): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API}${path}`, { headers: { Authorization: `Bearer ${token}` } });
  } catch {
    throw new Error('Could not reach kaizen-events. Check your connection and try again.');
  }
  if (res.status === 401) throw new Unauthorized('Your session has ended. Please sign in again.');
  if (res.status === 403) throw new Error('This account does not have access to Bidyuth 2027.');
  if (!res.ok) throw new Error(`kaizen-events returned an error (${res.status}).`);
  return res.json();
}

function Login({ onToken }: { onToken: (t: string) => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setBusy(true);
    setError('');
    try {
      const res = await fetch(`${API}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: String(data.get('email') ?? '').trim(), password: String(data.get('password') ?? '') }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok || typeof body.access_token !== 'string') throw new Error(typeof body.detail === 'string' ? body.detail : 'Sign-in failed.');
      onToken(body.access_token);
    } catch (err) {
      setError(err instanceof TypeError ? 'Could not reach kaizen-events. Check your connection and try again.' : (err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="mx-auto mt-16 flex w-full max-w-[26rem] flex-col gap-4 rounded-[28px] border-2 border-ink bg-bg-alt p-6 md:p-8">
      <h1 className="display text-display-sm">Staff sign-in</h1>
      <p className="text-body opacity-80">Use your kaizen-events account.</p>
      <label className="flex flex-col gap-1">
        <span className="mono text-label font-bold">Email</span>
        <input name="email" type="email" autoComplete="username" required className={FIELD} />
      </label>
      <label className="flex flex-col gap-1">
        <span className="mono text-label font-bold">Password</span>
        <input name="password" type="password" autoComplete="current-password" required className={FIELD} />
      </label>
      <button type="submit" disabled={busy} className="mono mt-2 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-secondary px-6 text-label font-bold text-bg transition-colors hover:bg-ink disabled:cursor-wait disabled:opacity-60">
        {busy ? 'Signing in' : 'Sign in'} <Bolt className="h-4 w-4" />
      </button>
      <p role="status" aria-live="polite" className="text-body">{error}</p>
    </form>
  );
}

interface StallBooking {
  id: string; stall_id: string; stall_kind: string; is_shared: boolean; share_name: string | null; share_phone: string | null; share_email: string | null;
  base_price: number; platform_fee: number; total_amount: number;
  status: 'paid' | 'pending' | 'abandoned' | 'refunded' | 'conflict';
  name: string; phone: string; email: string; business_category: string | null; cct: string | null; chapter: string | null;
  business_name: string; display_items: string; operator_name: string; operator_phone: string; message: string | null;
  razorpay_order_id: string | null; razorpay_payment_id: string | null; razorpay_refund_id: string | null; paid_at: string | null; created_at: string;
}

// The server charged demo prices before this instant (StallBookingController.StallsOpenAt); everything earlier is a test entry.
const REAL_FROM = Date.parse('2026-12-10T21:15:00+05:30');

const STATUS_LABEL: Record<StallBooking['status'], string> = {
  paid: 'Paid', pending: 'Paying now', abandoned: 'Not completed', refunded: 'Duplicate: auto-refunded', conflict: 'Duplicate: refund manually',
};
const STATUS_TONE: Record<StallBooking['status'], string> = {
  paid: 'bg-primary-2', pending: 'bg-secondary-2', abandoned: 'bg-ink/10', refunded: 'bg-ink/10', conflict: 'bg-secondary text-bg',
};

const COLUMNS: [string, (b: StallBooking) => string][] = [
  ['Stall', (b) => b.stall_id],
  ['Shared with', (b) => (b.is_shared ? `${b.share_name ?? ''}, ${b.share_phone ?? ''}${b.share_email ? `, ${b.share_email}` : ''}` : '-')],
  ['Status', (b) => STATUS_LABEL[b.status]],
  ['Name', (b) => b.name],
  ['Phone', (b) => b.phone],
  ['Email', (b) => b.email],
  ['Chapter', (b) => b.chapter ?? ''],
  ['CCT', (b) => b.cct ?? ''],
  ['Business category', (b) => b.business_category ?? ''],
  ['Business name', (b) => b.business_name],
  ['Displays', (b) => b.display_items],
  ['Operator', (b) => b.operator_name],
  ['Operator phone', (b) => b.operator_phone],
  ['Stall price', (b) => String(b.base_price)],
  ['Platform fee', (b) => String(b.platform_fee)],
  ['Total paid', (b) => String(b.total_amount)],
  ['Payment ID', (b) => b.razorpay_payment_id ?? ''],
  ['Refund ID', (b) => b.razorpay_refund_id ?? ''],
  ['Order ID', (b) => b.razorpay_order_id ?? ''],
  ['Booked on', (b) => new Date(b.paid_at ?? b.created_at).toLocaleString('en-IN')],
  ['Message', (b) => b.message ?? ''],
];

// Quote every cell; prefix cells a spreadsheet would run as a formula.
const csvCell = (v: string) => `"${(/^[=+\-@\t\r]/.test(v) ? `'${v}` : v).replace(/"/g, '""')}"`;

function downloadCsv(rows: StallBooking[]) {
  const lines = [COLUMNS.map(([h]) => csvCell(h)), ...rows.map((b) => COLUMNS.map(([, get]) => csvCell(get(b))))].map((r) => r.join(','));
  const url = URL.createObjectURL(new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: `bidyuth-stall-bookings-${new Date().toISOString().slice(0, 10)}.csv` });
  a.click();
  URL.revokeObjectURL(url);
}

function StallsSection({ token, onSignedOut }: { token: string; onSignedOut: () => void }) {
  const [rows, setRows] = useState<StallBooking[] | null>(null);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<'all' | StallBooking['status']>('all');

  const load = useCallback(async () => {
    setRows(null);
    setError('');
    try {
      // test entries from before the stalls opened stay in the database but out of this list, its totals and the CSV
      setRows((await apiGet<StallBooking[]>(`/stall-bookings/${EVENT_SLUG}`, token))
        .filter((b) => (b.status as string) !== 'demo' && Date.parse(b.created_at) >= REAL_FROM));
    } catch (err) {
      if (err instanceof Unauthorized) onSignedOut();
      setError((err as Error).message);
      setRows([]);
    }
  }, [token, onSignedOut]);

  useEffect(() => { load(); }, [load]);

  const paid = useMemo(() => (rows ?? []).filter((b) => b.status === 'paid'), [rows]);
  const shown = useMemo(() => (rows ?? []).filter((b) => filter === 'all' || b.status === filter), [rows, filter]);
  const sum = (k: 'base_price' | 'platform_fee' | 'total_amount') => paid.reduce((t, b) => t + b[k], 0);

  const stats: [string, string][] = [
    ['Stalls booked', String(paid.length)],
    ['Collected', rupees(sum('total_amount'))],
    ['To the event', rupees(sum('base_price'))],
    ['Platform fees', rupees(sum('platform_fee'))],
  ];

  return (
    <section aria-labelledby="stalls-title">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 id="stalls-title" className="display text-display-sm">Stall bookings</h2>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={load} className="mono inline-flex min-h-11 items-center rounded-full border-2 border-ink px-5 text-label font-bold transition-colors hover:bg-ink hover:text-bg">
            Refresh
          </button>
          <button type="button" disabled={!shown.length} onClick={() => downloadCsv(shown)} className="mono inline-flex min-h-11 items-center rounded-full bg-ink px-5 text-label font-bold text-bg transition-colors hover:bg-secondary disabled:opacity-50">
            Download CSV
          </button>
        </div>
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border-2 border-ink bg-ink md:grid-cols-4">
        {stats.map(([label, value]) => (
          <div key={label} className="bg-bg p-4">
            <dt className="mono text-label opacity-70">{label}</dt>
            <dd className="display mt-1 text-display-xs tabular-nums">{rows ? value : <span className="block h-8 w-24 animate-pulse rounded bg-ink/10 motion-reduce:animate-none" />}</dd>
          </div>
        ))}
      </dl>

      <label className="mt-6 flex max-w-[18rem] flex-col gap-1">
        <span className="mono text-label font-bold">Show</span>
        <select value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)} className={FIELD}>
          <option value="all">All bookings</option>
          {(Object.keys(STATUS_LABEL) as StallBooking['status'][]).map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
        </select>
      </label>

      <div role="status" aria-live="polite">
        {error && <p className="mt-6 rounded-xl bg-secondary-2 p-4 text-body">{error}</p>}
      </div>

      {rows === null ? (
        <div className="mt-6 flex flex-col gap-2" aria-label="Loading bookings">
          {[0, 1, 2, 3, 4].map((i) => <div key={i} className="h-12 animate-pulse rounded-xl bg-ink/10 motion-reduce:animate-none" />)}
        </div>
      ) : !error && shown.length === 0 ? (
        <div className="mt-6 rounded-[28px] border-2 border-dashed border-ink/40 p-6 md:p-8">
          <p className="display text-display-xs">{rows.length ? 'Nothing matches this filter' : 'No stall bookings yet'}</p>
          <p className="mt-2 text-body opacity-80">{rows.length ? 'Pick another status above.' : 'Bookings appear here as soon as a delegate starts paying for a stall.'}</p>
        </div>
      ) : shown.length > 0 && (
        <div className="mt-6 overflow-x-auto rounded-2xl border-2 border-ink">
          <table className="w-full min-w-[1100px] border-collapse text-left text-body">
            <thead className="bg-ink text-bg">
              <tr>{COLUMNS.map(([h]) => <th key={h} scope="col" className="mono whitespace-nowrap px-3 py-3 text-label">{h}</th>)}</tr>
            </thead>
            <tbody>
              {shown.map((b) => (
                <tr key={b.id} className="border-t border-ink/20 align-top">
                  {COLUMNS.map(([h, get]) => (
                    <td key={h} className="px-3 py-3">
                      {h === 'Status'
                        ? <span className={`mono inline-block whitespace-nowrap rounded-full px-3 py-1 text-label font-bold ${STATUS_TONE[b.status]}`}>{get(b)}</span>
                        : h.startsWith('Stall price') || h.startsWith('Platform') || h.startsWith('Total')
                          ? <span className="tabular-nums whitespace-nowrap">{rupees(Number(get(b)))}</span>
                          : <span className="break-words">{get(b) || '-'}</span>}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export function AdminPage() {
  const [token, setToken] = useState<string | null>(readToken);
  const [section, setSection] = useState<SectionKey>('stalls');
  const signIn = (t: string) => { saveToken(t); setToken(t); };
  const signOut = useCallback(() => { saveToken(null); setToken(null); }, []);

  return (
    <main className="min-h-screen px-4 py-8 md:px-8">
      <div className="mx-auto max-w-[1400px]">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-ink pb-4">
          <p className="display text-display-xs">Bidyuth 2027 <span className="serif">admin</span></p>
          {token && (
            <button type="button" onClick={signOut} className="mono min-h-11 text-label font-bold underline underline-offset-4 hover:text-secondary">
              Sign out
            </button>
          )}
        </header>

        {!token ? <Login onToken={signIn} /> : (
          <>
            <nav aria-label="Admin sections" className="mt-6 flex flex-wrap gap-2">
              {SECTIONS.map((s) => (
                <button
                  key={s.key}
                  type="button"
                  aria-current={section === s.key ? 'page' : undefined}
                  onClick={() => setSection(s.key)}
                  className={`mono inline-flex min-h-11 items-center rounded-full border-2 border-ink px-5 text-label font-bold transition-colors ${section === s.key ? 'bg-ink text-bg' : 'hover:bg-ink hover:text-bg'}`}
                >
                  {s.label}
                </button>
              ))}
            </nav>
            <div className="mt-8">
              {section === 'stalls' && <StallsSection token={token} onSignedOut={signOut} />}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
