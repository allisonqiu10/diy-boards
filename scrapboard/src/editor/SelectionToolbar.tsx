import { useLayoutEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import type { Attach, El, NoteFont, PhotoFormat, TapePattern } from '../types';
import { DEFAULT_ATTACH, HANGERS, LEGACY_TINTS, STICKY_TINTS, TAPES, TINT_NAMES, hanger } from '../catalog';
import { inchLabel } from '../geometry';
import { Icon } from '../components/Icon';
import { Menu } from '../components/Menu';

interface Props {
  el: El;
  flipped: boolean;
  /** on small screens the toolbar docks above the memory box instead of floating */
  docked: boolean;
  left: number;
  top: number;
  below: boolean;
  onChange: (patch: Partial<El>) => void;
  onFlip: () => void;
  onEditText: () => void;
  onCaption: () => void;
  onDescribe: () => void;
  onResize: (dir: 1 | -1) => void;
  onRotate: (dir: 1 | -1) => void;
  onFront: () => void;
  onBack: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  /** keyboard: leave the toolbar for the selected object, or the one after it. False if there's nothing there. */
  onExit: (to: 'object' | 'next') => boolean;
}

const FONTS: { id: NoteFont; label: string }[] = [
  { id: 'pen', label: 'Pen' },
  { id: 'type', label: 'Type' },
  { id: 'print', label: 'Print' },
];

export function SelectionToolbar(p: Props) {
  const [open, setOpen] = useState<'hang' | 'more' | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState({ dx: 0, top: p.top });
  const { el } = p;

  // keep the whole toolbar on screen, whatever its width
  useLayoutEffect(() => {
    const node = ref.current;
    const stage = node?.parentElement;
    if (!node || !stage || p.docked) return;
    const half = node.offsetWidth / 2; // not the bounding rect, which the entry animation shrinks
    const min = 10 + half;
    const max = stage.clientWidth - 10 - half;
    setAt({
      dx: p.left < min ? min - p.left : p.left > max ? max - p.left : 0,
      top: Math.min(p.top, stage.clientHeight - 10 - (p.below ? node.offsetHeight : 0)),
    });
  }, [p.left, p.top, p.below, p.docked, el.id, el.type, p.flipped, 'format' in el ? el.format : '']);

  // One Tab stop for the whole toolbar; arrow keys move along it.
  const buttons = () => [...ref.current!.querySelectorAll<HTMLButtonElement>('button:not([role^="menuitem"])')];
  useLayoutEffect(() => {
    const all = buttons();
    const on = Math.max(0, all.indexOf(document.activeElement as HTMLButtonElement));
    all.forEach((b, i) => (b.tabIndex = i === on ? 0 : -1));
  });
  const onKeyDown = (e: KeyboardEvent) => {
    const all = buttons();
    const i = all.indexOf(document.activeElement as HTMLButtonElement);
    const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: all.length - 1 }[e.key];
    if (to !== undefined) {
      e.preventDefault();
      const next = (to + all.length) % all.length;
      all.forEach((b, k) => (b.tabIndex = k === next ? 0 : -1));
      all[next].focus();
    } else if (e.key === 'Tab') {
      if (p.onExit(e.shiftKey ? 'object' : 'next')) e.preventDefault();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      p.onExit('object');
    }
  };

  const set = (patch: Record<string, unknown>) => p.onChange(patch as Partial<El>);
  const toggle = (m: 'hang' | 'more') => setOpen((o) => (o === m ? null : m));
  const shut = () => setOpen(null);
  /** menu items that act once: close, and hand focus back to the button that opened the menu */
  const once = (fn: () => void) => () => {
    ref.current?.querySelector<HTMLElement>('[aria-expanded="true"]')?.focus();
    shut();
    fn();
  };
  const captioned = el.type === 'strip' || (el.type === 'photo' && el.format === 'polaroid');
  const tint = el.type === 'note' && el.tint ? LEGACY_TINTS[el.tint.toUpperCase()] ?? el.tint : STICKY_TINTS[0];

  return (
    <div
      className={`seltool no-export ${p.docked ? 'is-docked' : p.below ? 'is-below' : ''}`}
      ref={ref}
      style={p.docked ? undefined : { left: p.left + at.dx, top: at.top }}
      onPointerDown={(e) => e.stopPropagation()}
      onKeyDown={onKeyDown}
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
            <div className="swatches" role="group" aria-label="Paper color">
              {STICKY_TINTS.map((t) => (
                <button key={t} className={`swatch ${tint === t ? 'is-on' : ''}`} style={{ background: t }} onClick={() => set({ tint: t })} aria-pressed={tint === t} aria-label={TINT_NAMES[t]} title={TINT_NAMES[t]} />
              ))}
            </div>
          )}
        </>
      )}

      {captioned && !p.flipped && (
        <button className="tbtn" onClick={p.onCaption}><Icon name="pen" size={16} /> Caption</button>
      )}

      {el.type === 'tape' && (
        <div className="swatches" role="group" aria-label="Tape pattern">
          {TAPES.map((t) => (
            <button key={t.pattern} className={`swatch swatch-tape ${el.pattern === t.pattern ? 'is-on' : ''}`} onClick={() => set({ pattern: t.pattern as TapePattern })} aria-pressed={el.pattern === t.pattern} aria-label={t.label} title={t.label}>
              <span className={`tape tape-${t.pattern}`} />
            </button>
          ))}
        </div>
      )}

      {'attach' in el && !p.flipped && (
        <div className="tmore">
          <button className="tbtn" onClick={() => toggle('hang')} aria-haspopup="menu" aria-expanded={open === 'hang'} title="How it’s hung up">
            <HangGlyph a={el.attach} /> Hang
          </button>
          {open === 'hang' && (
            <Menu className="tmenu hang-menu" label="Hang with" onClose={shut}>
              {HANGERS.map((h) => (
                <button key={h.id} role="menuitemradio" aria-checked={el.attach === h.id} className={el.attach === h.id ? 'is-on' : ''} onClick={once(() => set({ attach: h.id }))}>
                  <HangGlyph a={h.id} />
                  <small>{h.label}</small>
                </button>
              ))}
            </Menu>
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
        <button className="tbtn tbtn-icon" onClick={() => toggle('more')} aria-haspopup="menu" aria-expanded={open === 'more'} aria-label="Size, rotation and order" title="Size, rotation and order">
          <Icon name="more" />
        </button>
        {open === 'more' && (
          <Menu className="tmenu more-menu" label="Size, rotation and order" onClose={shut}>
            {/* these stay open so you can press them again */}
            <div className="tstep" role="group" aria-label="Size">
              <button role="menuitem" onClick={() => p.onResize(-1)} aria-label="Smaller"><Icon name="smaller" size={16} /></button>
              <span>{inchLabel(el)}</span>
              <button role="menuitem" onClick={() => p.onResize(1)} aria-label="Bigger"><Icon name="plus" size={16} /></button>
            </div>
            <div className="tstep" role="group" aria-label="Rotation">
              <button role="menuitem" onClick={() => p.onRotate(-1)} aria-label="Rotate left"><Icon name="left" size={16} /></button>
              <span>{Math.round(el.rot)}°</span>
              <button role="menuitem" onClick={() => p.onRotate(1)} aria-label="Rotate right"><Icon name="right" size={16} /></button>
            </div>
            <button role="menuitem" onClick={once(p.onFront)}><Icon name="front" size={16} /> Bring to front <kbd>]</kbd></button>
            <button role="menuitem" onClick={once(p.onBack)}><Icon name="backward" size={16} /> Send to back <kbd>[</kbd></button>
            <button role="menuitem" onClick={once(p.onDuplicate)}><Icon name="copy" size={16} /> Duplicate <kbd>⌘D</kbd></button>
            {((el.type === 'photo' && el.src) || (el.type === 'strip' && el.srcs.some(Boolean)) || el.type === 'sticker') && (
              <button role="menuitem" onClick={once(p.onDescribe)}><Icon name="text" size={16} /> Describe for screen readers</button>
            )}
          </Menu>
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
    <div className="seg" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.id} aria-pressed={value === o.id} className={`${value === o.id ? 'is-on' : ''} ${fontPreview ? `font-${o.id}` : ''}`} onClick={() => onPick(o.id)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}
