import { useEffect, useState } from 'react';
import { REGISTRATION_PAUSE } from '../data/event';

/** True once the visitor's clock passes `iso`; flips live without a reload. */
export function useOpenAt(iso: string) {
  const at = new Date(iso).getTime();
  const [open, setOpen] = useState(() => Date.now() >= at);
  useEffect(() => {
    if (open) return;
    const id = window.setTimeout(() => setOpen(true), at - Date.now());
    return () => window.clearTimeout(id);
  }, [at, open]);
  return open;
}

/** True while the registration form is closed for the price change. */
export function useRegistrationPaused() {
  const started = useOpenAt(REGISTRATION_PAUSE.from);
  return started && !REGISTRATION_PAUSE.reopened;
}
