import { useEffect, useRef } from 'react';

/**
 * Writing on a phone: the board is too small to type on directly, so text opens in a
 * full-size field along the bottom while the object on the board updates live.
 */
export function TextSheet({ label, value, multiline, onChange, onDone }: { label: string; value: string; multiline: boolean; onChange: (v: string) => void; onDone: () => void }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const t = ref.current!;
    t.focus();
    t.setSelectionRange(t.value.length, t.value.length);
  }, []);
  return (
    <div className="text-sheet no-export">
      <label htmlFor="sheet-text">{label}</label>
      <button className="btn btn-dark" onClick={onDone}>Done</button>
      <textarea
        id="sheet-text"
        ref={ref}
        rows={multiline ? 4 : 1}
        value={value}
        onChange={(e) => onChange(multiline ? e.target.value : e.target.value.replace(/\n/g, ''))}
        onKeyDown={(e) => {
          if (e.key === 'Escape' || (e.key === 'Enter' && (e.metaKey || !multiline))) {
            e.preventDefault();
            onDone();
          }
        }}
      />
    </div>
  );
}
