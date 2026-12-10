import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';

const NEXT = ['ArrowDown', 'ArrowRight'];
const PREV = ['ArrowUp', 'ArrowLeft'];

/**
 * A pop-up menu. Focus moves in when it opens, arrow keys move between items, and
 * Escape, Tab or a press outside closes it. Render it next to the button that opens
 * it: `<div><button/><Menu/></div>`. It nudges itself to stay on screen.
 */
export function Menu({ label, className, onClose, children }: { label: string; className: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;
  const [fit, setFit] = useState({ up: false, dx: 0 });

  const items = () => [...ref.current!.querySelectorAll<HTMLElement>('[role^="menuitem"]')];

  useLayoutEffect(() => {
    const m = ref.current!;
    const r = m.getBoundingClientRect();
    const left = r.left + (r.width - m.offsetWidth) / 2;
    const over = left + m.offsetWidth - (window.innerWidth - 8);
    setFit({ up: r.top + m.offsetHeight > window.innerHeight - 8, dx: left < 8 ? 8 - left : over > 0 ? -over : 0 });
    (m.querySelector<HTMLElement>('[aria-checked="true"]') ?? items()[0])?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    const outside = (e: PointerEvent) => {
      if (!ref.current?.parentElement?.contains(e.target as Node)) close.current();
    };
    document.addEventListener('pointerdown', outside, true);
    return () => document.removeEventListener('pointerdown', outside, true);
  }, []);

  const onKeyDown = (e: KeyboardEvent) => {
    e.stopPropagation();
    const all = items();
    const at = all.indexOf(document.activeElement as HTMLElement);
    const go = (i: number) => {
      e.preventDefault();
      all[(i + all.length) % all.length]?.focus();
    };
    if (NEXT.includes(e.key)) go(at + 1);
    else if (PREV.includes(e.key)) go(at - 1);
    else if (e.key === 'Home') go(0);
    else if (e.key === 'End') go(all.length - 1);
    else if (e.key === 'Escape' || e.key === 'Tab') {
      e.preventDefault();
      ref.current?.parentElement?.querySelector<HTMLElement>('[aria-haspopup]')?.focus();
      close.current();
    }
  };

  return (
    <div ref={ref} className={`${className} ${fit.up ? 'is-up' : ''}`} style={{ marginLeft: fit.dx }} role="menu" aria-label={label} onKeyDown={onKeyDown}>
      {children}
    </div>
  );
}
