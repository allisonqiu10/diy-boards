import { useEffect, useRef } from 'react';
import type { CSSProperties } from 'react';
import type { Attach, El, NoteEl } from '../types';
import { CAMERA, baseSize } from '../geometry';
import { altFor, describe } from '../alt';
import { LEGACY_TINTS, STICKY_TINTS, hanger } from '../catalog';

export type Editing = null | 'text' | 'caption' | 'back';

interface Props {
  el: El;
  z: number;
  flipped?: boolean;
  editing?: Editing;
  lifted?: boolean;
  fresh?: boolean;
  selected?: boolean;
  interactive?: boolean;
  /** wait to load photos until they scroll near the screen (home page previews) */
  lazy?: boolean;
  onText?: (field: 'text' | 'caption' | 'back', value: string) => void;
  onDoneEditing?: () => void;
}

export function ElementView({ el, z, flipped, editing, lifted, fresh, selected, interactive, lazy, onText, onDoneEditing }: Props) {
  const { w, h } = baseSize(el);
  const style: CSSProperties = {
    left: el.x,
    top: el.y,
    width: w,
    height: h,
    zIndex: z,
    transform: `translate(-50%, -50%) rotate(${el.rot}deg) scale(${el.scale})`,
    ['--s' as string]: el.scale,
  };
  const cls = ['el', `el-${el.type}`, el.type === 'photo' && `fmt-${el.format}`, lifted && 'is-lifted', fresh && 'is-fresh', selected && 'is-selected', interactive && 'is-interactive']
    .filter(Boolean)
    .join(' ');
  const hasBack = el.type === 'photo' || el.type === 'strip' || el.type === 'note';

  return (
    <div
      className={cls}
      style={style}
      data-id={el.id}
      // while its text is being edited it holds a textarea, so it can't also be a button
      {...(interactive ? { tabIndex: 0, role: editing ? 'group' : 'button', 'aria-label': describe(el) } : {})}
    >
      <div className={`flipper ${flipped ? 'is-flipped' : ''}`}>
        <div className="face front" aria-hidden={flipped || undefined}>
          <Front el={el} lazy={lazy} editing={editing} onText={onText} onDone={onDoneEditing} />
        </div>
        {hasBack && (
          <div className="face back" aria-hidden={!flipped || undefined}>
            <Back el={el} editing={flipped && editing === 'back'} onText={onText} onDone={onDoneEditing} />
          </div>
        )}
      </div>
      {'attach' in el && !flipped && <Attachment kind={el.attach} color={el.pinColor} scale={el.scale} />}
    </div>
  );
}

function EditableText({ value, onChange, onDone, className, placeholder, label, multiline = true }: {
  value: string;
  onChange: (v: string) => void;
  onDone?: () => void;
  className: string;
  placeholder: string;
  label: string;
  multiline?: boolean;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const t = ref.current;
    if (!t) return;
    t.focus();
    t.setSelectionRange(t.value.length, t.value.length);
  }, []);
  return (
    <textarea
      ref={ref}
      className={`${className} editing`}
      value={value}
      placeholder={placeholder}
      aria-label={label}
      spellCheck={false}
      onChange={(e) => onChange(multiline ? e.target.value : e.target.value.replace(/\n/g, ''))}
      onPointerDown={(e) => e.stopPropagation()}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === 'Escape' || (e.key === 'Enter' && (e.metaKey || !multiline))) {
          e.preventDefault();
          const object = e.currentTarget.closest<HTMLElement>('.el');
          onDone?.();
          object?.focus({ preventScroll: true });
        }
      }}
      onBlur={() => onDone?.()}
    />
  );
}

function Front({ el, lazy, editing, onText, onDone }: { el: El; lazy?: boolean; editing?: Editing; onText?: Props['onText']; onDone?: () => void }) {
  const loading = lazy ? 'lazy' : undefined;
  switch (el.type) {
    case 'photo': {
      const img = el.src ? <img src={el.src} alt={altFor(el.src, el.alt)} loading={loading} decoding="async" draggable={false} /> : <EmptySlot />;
      if (el.format === 'polaroid')
        return (
          <div className="polaroid">
            <div className="polaroid-img" data-slot="0">{img}</div>
            {editing === 'caption' ? (
              <EditableText className="polaroid-caption" value={el.caption ?? ''} label="Caption" placeholder="write a caption" multiline={false}
                onChange={(v) => onText?.('caption', v)} onDone={onDone} />
            ) : (
              <div className="polaroid-caption">{el.caption}</div>
            )}
          </div>
        );
      if (el.format === 'camera') {
        const sc = CAMERA.screen;
        return (
          <div className="camera-frame">
            <div className="camera-screen" data-slot="0" style={{ left: `${sc.left * 100}%`, top: `${sc.top * 100}%`, width: `${sc.width * 100}%`, height: `${sc.height * 100}%` }}>
              {img}
            </div>
            <img className="camera-body" src={CAMERA.src} alt="" draggable={false} />
          </div>
        );
      }
      if (el.format === 'postcard') return <div className="postcard-front" data-slot="0">{img}</div>;
      return <div className="print" data-slot="0">{img}<span className="gloss" /></div>;
    }
    case 'strip':
      return (
        <div className="strip">
          {el.srcs.map((s, i) => (
            <div className="strip-frame" key={i} data-slot={i}>{s ? <img src={s} alt={i === 0 && el.alt ? el.alt : altFor(s)} loading={loading} decoding="async" draggable={false} /> : <EmptySlot small />}</div>
          ))}
          {editing === 'caption' ? (
            <EditableText className="strip-label" value={el.caption ?? ''} label="Caption" placeholder="write a caption" multiline={false}
              onChange={(v) => onText?.('caption', v)} onDone={onDone} />
          ) : (
            <div className="strip-label">{el.caption || '· · ·'}</div>
          )}
        </div>
      );
    case 'sticker':
      return <img className="sticker" src={el.src} alt={el.alt ?? ''} draggable={false} />;
    case 'note':
      return <Note el={el} editing={editing === 'text'} onText={onText} onDone={onDone} />;
    case 'tape':
      return <div className={`tape tape-${el.pattern}`} />;
  }
}

function EmptySlot({ small }: { small?: boolean }) {
  return (
    <div className={`empty-slot ${small ? 'is-small' : ''}`}>
      <span>+</span>
      {!small && <em>drop a photo</em>}
    </div>
  );
}

function Note({ el, editing, onText, onDone }: { el: NoteEl; editing: boolean; onText?: Props['onText']; onDone?: () => void }) {
  const tint = el.tint ? LEGACY_TINTS[el.tint.toUpperCase()] ?? el.tint : STICKY_TINTS[0];
  const style = el.paper === 'sticky' ? { background: tint } : undefined;
  return (
    <div className={`note note-${el.paper} font-${el.font}`} style={style}>
      {editing ? (
        <EditableText className="note-text" value={el.text} label="Note text" placeholder="Write something…" onChange={(v) => onText?.('text', v)} onDone={onDone} />
      ) : (
        <div className="note-text">{el.text || <span className="placeholder">Nothing written yet</span>}</div>
      )}
    </div>
  );
}

function Back({ el, editing, onText, onDone }: { el: El; editing?: boolean; onText?: Props['onText']; onDone?: () => void }) {
  const text = 'back' in el ? el.back ?? '' : '';
  const isPostcard = el.type === 'photo' && el.format === 'postcard';
  const body = editing ? (
    <EditableText className="back-text" value={text} label="Writing on the back" placeholder="Write on the back…" onChange={(v) => onText?.('back', v)} onDone={onDone} />
  ) : (
    <div className="back-text">{text || <span className="placeholder">Nothing written on the back</span>}</div>
  );
  if (isPostcard)
    return (
      <div className="postcard-back">
        <div className="pc-msg">{body}</div>
        <div className="pc-addr">
          <div className="pc-stamp" />
          <i /><i /><i />
        </div>
      </div>
    );
  return <div className={`photo-back back-${el.type}`}>{body}</div>;
}

/* ---------- pins, tape, photo corners ---------- */

export function Pin({ color, size = 26 }: { color: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 30 30" aria-hidden>
      <ellipse cx="18.5" cy="19" rx="8" ry="6" fill="rgba(30,20,10,.28)" />
      <circle cx="15" cy="14" r="9.2" fill={color} />
      <circle cx="15" cy="14" r="9.2" fill="url(#pinShade)" />
      <ellipse cx="11.8" cy="10.6" rx="3.2" ry="2.3" fill="#fff" opacity=".55" />
    </svg>
  );
}

export function PinDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden>
      <defs>
        <radialGradient id="pinShade" cx="38%" cy="32%" r="75%">
          <stop offset="0" stopColor="#fff" stopOpacity=".05" />
          <stop offset=".7" stopColor="#000" stopOpacity=".05" />
          <stop offset="1" stopColor="#000" stopOpacity=".32" />
        </radialGradient>
      </defs>
    </svg>
  );
}

function Attachment({ kind, color, scale }: { kind: Attach; color: string; scale: number }) {
  // Pins, clips and tape stay their real size when the photo is enlarged.
  const inv = { transform: `scale(${1 / scale})` };
  if (kind === 'pin')
    return (
      <div className="attach attach-pin" style={inv}>
        <Pin color={color} />
      </div>
    );
  if (kind === 'tape')
    return (
      <div className="attach attach-tape" style={{ transform: `translateX(-50%) rotate(-4deg) scale(${1 / scale})` }}>
        <div className="tape tape-kraft" />
      </div>
    );
  if (kind === 'corners')
    return (
      <>
        {(['tl', 'tr', 'bl', 'br'] as const).map((c) => (
          <div key={c} className={`attach corner corner-${c}`} style={inv} />
        ))}
      </>
    );
  if (kind === 'none') return null;
  const h = hanger(kind);
  return (
    <div className={`attach attach-shiny attach-${kind}`} style={inv}>
      <img src={h.img} alt="" draggable={false} />
    </div>
  );
}
