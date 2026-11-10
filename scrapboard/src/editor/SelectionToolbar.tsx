import { useLayoutEffect, useRef, useState } from 'react';
import type { Attach, El, NoteFont, PhotoFormat, TapePattern } from '../types';
import { DEFAULT_ATTACH, HANGERS, STICKY_TINTS, TAPES, hanger } from '../catalog';
import { Icon } from '../components/Icon';

interface Props {
  el: El;
  flipped: boolean;
  left: number;
  top: number;
  below: boolean;
  onChange: (patch: Partial<El>) => void;
  onFlip: () => void;
  onEditText: () => void;
  onFront: () => void;
  onBack: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
}


const FONTS: { id: NoteFont; label: string }[] = [
  { id: 'pen', label: 'Pen' },
  { id: 'type', label: 'Type' },
  { id: 'print', label: 'Print' },
];

export function SelectionToolbar(p: Props) {
  const [more, setMore] = useState(false);
  const [hang, setHang] = useState(false);
  // keep the whole toolbar on screen, whatever its width
  const ref = useRef<HTMLDivElement>(null);
  const [dx, setDx] = useState(0);
  useLayoutEffect(() => {
    const node = ref.current;
    const parent = node?.parentElement;
    if (!node || !parent) return;
    const r = node.getBoundingClientRect();
    const pr = parent.getBoundingClientRect();
    const half = r.width / 2;
    const center = pr.left + p.left;
    const min = pr.left + 10 + half;
    const max = pr.right - 10 - half;
    setDx(center < min ? min - center : center > max ? max - center : 0);
  }, [p.left, p.top, p.el.id, p.el.type, p.flipped, 'format' in p.el ? p.el.format : '']);
  const { el } = p;
  const set = (patch: Record<string, unknown>) => p.onChange(patch as Partial<El>);

  return (
    <div
      className={`seltool no-export ${p.below ? 'is-below' : ''}`}
      ref={ref}
      style={{ left: p.left + dx, top: p.top }}
      onPointerDown={(e) => e.stopPropagation()}
      role="toolbar"
      aria-label="Selected item"
    >
      {el.type === 'photo' && !p.flipped && (
        <Seg label="Format" value={el.format} options={[
          { id: 'print', label: 'Print' },
          { id: 'polaroid', label: 'Polaroid' },
          { id: 'camera', label: 'Camera' },
          { id: 'postcard', label: 'Postcard' },
        ]} onPick={(v) => set({ format: v as PhotoFormat, attach: DEFAULT_ATTACH[v as PhotoFormat] })} />
      )}

      {el.type === 'note' && !p.flipped && (
        <>
          <button className="tbtn" onClick={p.onEditText}><Icon name="pen" size={16} /> Write</button>
          <Seg label="Lettering" value={el.font} options={FONTS} onPick={(v) => set({ font: v })} fontPreview />
          {el.paper === 'sticky' && (
            <div className="swatches" aria-label="Paper colour">
              {STICKY_TINTS.map((t) => (
                <button key={t} className={`swatch ${el.tint === t ? 'is-on' : ''}`} style={{ background: t }} onClick={() => set({ tint: t })} aria-label="Paper colour" />
              ))}
            </div>
          )}
        </>
      )}

      {el.type === 'tape' && (
        <div className="swatches" aria-label="Tape pattern">
          {TAPES.map((t) => (
            <button key={t.pattern} className={`swatch swatch-tape ${el.pattern === t.pattern ? 'is-on' : ''}`} onClick={() => set({ pattern: t.pattern as TapePattern })} aria-label={t.label} title={t.label}>
              <span className={`tape tape-${t.pattern}`} />
            </button>
          ))}
        </div>
      )}

      {'attach' in el && !p.flipped && (
        <div className="tmore">
          <button className="tbtn" onClick={() => { setHang((h) => !h); setMore(false); }} aria-expanded={hang} title="How it's hung up">
            <HangGlyph a={el.attach} /> Hang
          </button>
          {hang && (
            <div className="tmenu hang-menu" role="radiogroup" aria-label="Hang with">
              {HANGERS.map((h) => (
                <button key={h.id} role="radio" aria-checked={el.attach === h.id} className={el.attach === h.id ? 'is-on' : ''}
                  onClick={() => { set({ attach: h.id }); setHang(false); }} title={h.label}>
                  <HangGlyph a={h.id} />
                  <small>{h.label}</small>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {'attach' in el && (
        <button className={`tbtn ${p.flipped ? 'is-on' : ''}`} onClick={p.onFlip} title="Turn it over to write on the back">
          <Icon name="flip" size={16} /> {p.flipped ? 'Turn back' : 'Back'}
        </button>
      )}

      <span className="tsep" />
      <div className="tmore">
        <button className="tbtn tbtn-icon" onClick={() => { setMore((m) => !m); setHang(false); }} aria-expanded={more} aria-label="More options" title="More">
          <Icon name="more" />
        </button>
        {more && (
          <div className="tmenu" role="menu" onClick={() => setMore(false)}>
            <button role="menuitem" onClick={p.onFront}><Icon name="front" size={16} /> Bring to front <kbd>]</kbd></button>
            <button role="menuitem" onClick={p.onBack}><Icon name="backward" size={16} /> Send to back <kbd>[</kbd></button>
            <button role="menuitem" onClick={p.onDuplicate}><Icon name="copy" size={16} /> Duplicate <kbd>⌘D</kbd></button>
          </div>
        )}
      </div>
      <button className="tbtn tbtn-icon tbtn-danger" onClick={p.onDelete} aria-label="Remove from board" title="Remove from board (Delete)">
        <Icon name="trash" />
      </button>
    </div>
  );
}

function HangGlyph({ a }: { a: Attach }) {
  const h = hanger(a);
  return h.img ? <img className="hang-img" src={h.img} alt="" /> : <span className={`att-glyph att-${a}`} aria-hidden />;
}

function Seg({ label, value, options, onPick, fontPreview }: { label: string; value: string; options: { id: string; label: string }[]; onPick: (v: string) => void; fontPreview?: boolean }) {
  return (
    <div className="seg" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button key={o.id} role="radio" aria-checked={value === o.id} className={`${value === o.id ? 'is-on' : ''} ${fontPreview ? `font-${o.id}` : ''}`} onClick={() => onPick(o.id)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}
