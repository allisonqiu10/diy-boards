import { useEffect, useState } from 'react';

export function useMedia(query: string): boolean {
  const [on, setOn] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const change = () => setOn(mq.matches);
    change();
    mq.addEventListener('change', change);
    return () => mq.removeEventListener('change', change);
  }, [query]);
  return on;
}

/** Phones and small tablets, upright or sideways. Keep in step with the matching query in styles.css. */
export const COMPACT = '(max-width: 900px), (max-height: 500px)';

const SITE = 'diy memory boards';
let navigated = false;
window.addEventListener('hashchange', () => (navigated = true));

/**
 * Names the browser tab after the screen and, when the user moved here from another
 * screen, puts focus on its heading so screen readers announce the change.
 */
export function useScreen(title: string | null) {
  const ready = title !== null;
  useEffect(() => {
    if (title !== null) document.title = title ? `${title} · ${SITE}` : SITE;
  }, [title]);
  useEffect(() => {
    if (!ready || !navigated) return;
    navigated = false;
    document.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true });
  }, [ready]);
}
