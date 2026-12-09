import { useEffect, useState } from 'react';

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
