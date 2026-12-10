import { useId, useLayoutEffect, useRef } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import { Icon } from './Icon';

// Safari doesn't focus buttons on click, so remember what was last pressed as well.
let lastPressed: HTMLElement | null = null;
document.addEventListener('click', (e) => (lastPressed = (e.target as Element).closest<HTMLElement>('button, a, [tabindex]')), true);

const FOCUSABLE = 'a[href], button:not(:disabled), input:not(:disabled), textarea, select, [tabindex="0"]';

interface DialogProps {
  className: string;
  onClose: () => void;
  label?: string;
  labelledBy?: string;
  children: ReactNode;
}

/**
 * A native modal <dialog>: the page behind it is inert, Escape closes it, Tab stays
 * inside, and focus goes back to whatever opened it. Focus starts on [data-autofocus]
 * if there is one, otherwise on the first control.
 */
export function Dialog({ className, onClose, label, labelledBy, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const d = ref.current!;
    const active = document.activeElement as HTMLElement | null;
    const opener = active && active !== document.body ? active : lastPressed;
    d.showModal();
    (d.querySelector<HTMLElement>('[data-autofocus]') ?? d.querySelector<HTMLElement>(FOCUSABLE))?.focus();
    return () => {
      d.close();
      if (opener?.isConnected) opener.focus({ preventScroll: true });
      else document.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true });
    };
  }, []);

  const trap = (e: KeyboardEvent) => {
    e.stopPropagation(); // shortcuts behind the dialog stay quiet
    if (e.key !== 'Tab') return;
    const all = [...ref.current!.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((n) => n.offsetParent !== null && n.tabIndex >= 0);
    if (!all.length) return;
    const at = all.indexOf(document.activeElement as HTMLElement);
    if (e.shiftKey ? at <= 0 : at === all.length - 1) {
      e.preventDefault();
      all[e.shiftKey ? all.length - 1 : 0].focus();
    }
  };

  return (
    <dialog
      ref={ref}
      className={className}
      aria-label={label}
      aria-labelledby={labelledBy}
      onKeyDown={trap}
      onCancel={(e) => {
        e.preventDefault(); // React owns open/closed
        onClose();
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      {children}
    </dialog>
  );
}

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const id = useId();
  return (
    <Dialog className="modal-scrim" labelledBy={id} onClose={onClose}>
      <div className="modal">
        <div className="modal-head">
          <h2 id={id}>{title}</h2>
          <button className="btn btn-icon" onClick={onClose} aria-label="Close">
            <Icon name="x" />
          </button>
        </div>
        {children}
      </div>
    </Dialog>
  );
}
