import { useRef, useState } from 'react';
import type { DragEvent } from 'react';
import type { BoxPhoto, NotePaper, PhotoFormat, TapePattern } from '../types';
import { STICKER_GROUPS, TAPES } from '../catalog';
import type { StickerDef } from '../catalog';
import { NOTE_SIZES } from '../geometry';
import { Icon } from '../components/Icon';

export type Tab = 'photos' | 'stickers' | 'notes';
export type DragPayload =
  | { kind: 'photo'; id: string }
  | { kind: 'sticker'; src: string }
  | { kind: 'note'; paper: NotePaper }
  | { kind: 'tape'; pattern: TapePattern };

export const DRAG_MIME = 'application/x-pinned';

interface Props {
  box: BoxPhoto[];
  used: Set<string>;
  tab: Tab;
  setTab: (t: Tab) => void;
  format: PhotoFormat;
  setFormat: (f: PhotoFormat) => void;
  onUpload: (files: FileList | File[]) => void;
  onRemove: (id: string) => void;
  onPhoto: (p: BoxPhoto) => void;
  onStrip: (ps: BoxPhoto[]) => void;
  onSticker: (s: StickerDef) => void;
  onNote: (p: NotePaper) => void;
  onTape: (p: TapePattern) => void;
}

const drag = (payload: DragPayload) => (e: DragEvent) => {
  e.dataTransfer.setData(DRAG_MIME, JSON.stringify(payload));
  e.dataTransfer.effectAllowed = 'copy';
};

const FORMATS: { id: PhotoFormat; label: string; size: string }[] = [
  { id: 'print', label: 'Print', size: '4×6' },
  { id: 'polaroid', label: 'Polaroid', size: '3.5×4.2' },
  { id: 'postcard', label: 'Postcard', size: '6×4' },
];

export function MemoryBox(p: Props) {
  const file = useRef<HTMLInputElement>(null);
  const [stripPick, setStripPick] = useState<string[] | null>(null);
  const [over, setOver] = useState(false);
  const pinnedCount = p.box.filter((b) => p.used.has(b.src)).length;

  const tabs: { id: Tab; label: string; icon: string }[] = [
    { id: 'photos', label: 'Photos', icon: 'box' },
    { id: 'stickers', label: 'Stickers', icon: 'sticker' },
    { id: 'notes', label: 'Notes & tape', icon: 'note' },
  ];

  return (
    <aside
      className={`memory-box ${over ? 'is-over' : ''}`}
      aria-label="Memory box"
      onDragOver={(e) => {
        if (e.dataTransfer.types.includes('Files')) {
          e.preventDefault();
          setOver(true);
        }
      }}
      onDragLeave={(e) => e.currentTarget === e.target && setOver(false)}
      onDrop={(e) => {
        if (!e.dataTransfer.files.length) return;
        e.preventDefault();
        setOver(false);
        p.setTab('photos');
        p.onUpload(e.dataTransfer.files);
      }}
    >
      <div className="box-head">
        <h2>Memory box</h2>
        <p>Everything waits here until you choose where it belongs.</p>
      </div>

      <div className="tabs" role="tablist">
        {tabs.map((t) => (
          <button key={t.id} role="tab" aria-selected={p.tab === t.id} className={`tab ${p.tab === t.id ? 'is-on' : ''}`} onClick={() => p.setTab(t.id)}>
            {t.label}
          </button>
        ))}
      </div>

      <div className="box-body">
        {p.tab === 'photos' && (
          <>
            <input
              ref={file}
              type="file"
              accept="image/*"
              multiple
              hidden
              onChange={(e) => {
                if (e.target.files?.length) p.onUpload(e.target.files);
                e.target.value = '';
              }}
            />

            {p.box.length === 0 ? (
              <button className="box-empty" onClick={() => file.current?.click()}>
                <Icon name="upload" size={22} />
                <strong>Your memory box is empty</strong>
                <span>Add the photos you’re thinking about. They’ll wait here until you decide which ones earn a spot on the board.</span>
                <span className="btn btn-dark btn-sm">Choose photos</span>
              </button>
            ) : (
              <>
                <div className="box-row">
                  <span className="box-count">
                    <strong>{pinnedCount}</strong> of {p.box.length} pinned
                  </span>
                  <button className="btn btn-ghost btn-sm" onClick={() => file.current?.click()}>
                    <Icon name="upload" size={15} /> Add photos
                  </button>
                </div>

                {stripPick === null ? (
                  <>
                    <div className="label-row">Print new photos as</div>
                    <div className="seg-format" role="radiogroup" aria-label="Print format">
                      {FORMATS.map((f) => (
                        <button key={f.id} role="radio" aria-checked={p.format === f.id} className={p.format === f.id ? 'is-on' : ''} onClick={() => p.setFormat(f.id)}>
                          <span className={`fmt-glyph fmt-${f.id}`} aria-hidden />
                          {f.label}
                          <small>{f.size} in</small>
                        </button>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="strip-banner">
                    <strong>Choose 2–4 photos for the strip</strong>
                    <span>{stripPick.length} chosen</span>
                  </div>
                )}

                <ul className="box-grid">
                  {p.box.map((b) => {
                    const on = p.used.has(b.src);
                    const pickIdx = stripPick?.indexOf(b.id) ?? -1;
                    return (
                      <li key={b.id} className={`box-photo ${on ? 'is-pinned' : ''} ${pickIdx >= 0 ? 'is-picked' : ''}`}>
                        <button
                          draggable={stripPick === null}
                          onDragStart={drag({ kind: 'photo', id: b.id })}
                          onClick={() => {
                            if (stripPick === null) return p.onPhoto(b);
                            setStripPick(pickIdx >= 0 ? stripPick.filter((x) => x !== b.id) : stripPick.length < 4 ? [...stripPick, b.id] : stripPick);
                          }}
                          aria-label={stripPick ? `Choose for strip` : `Pin this photo to the board${on ? ' (already pinned)' : ''}`}
                          title={stripPick ? 'Choose for the strip' : 'Click or drag onto the board'}
                        >
                          <img src={b.src} alt="" draggable={false} />
                          {on && stripPick === null && <span className="pinned-tag">On board</span>}
                          {pickIdx >= 0 && <span className="pick-num">{pickIdx + 1}</span>}
                        </button>
                        {stripPick === null && (
                          <button className="box-remove" onClick={() => p.onRemove(b.id)} aria-label="Remove from memory box" title="Remove from box">
                            <Icon name="x" size={12} />
                          </button>
                        )}
                      </li>
                    );
                  })}
                </ul>

                {stripPick === null ? (
                  <button className="btn btn-ghost btn-block" onClick={() => setStripPick([])} disabled={p.box.length < 2}>
                    <Icon name="strip" size={16} /> Make a photo strip
                  </button>
                ) : (
                  <div className="strip-actions">
                    <button className="btn btn-ghost" onClick={() => setStripPick(null)}>Cancel</button>
                    <button
                      className="btn btn-primary"
                      disabled={stripPick.length < 2}
                      onClick={() => {
                        p.onStrip(stripPick.map((id) => p.box.find((b) => b.id === id)!));
                        setStripPick(null);
                      }}
                    >
                      Print strip
                    </button>
                  </div>
                )}
              </>
            )}
          </>
        )}

        {p.tab === 'stickers' &&
          STICKER_GROUPS.map((g) => (
            <section key={g.name} className="box-section">
              <div className="label-row">
                {g.name} <span>{g.note}</span>
              </div>
              <ul className="sticker-grid">
                {g.items.map((s) => (
                  <li key={s.src}>
                    <button draggable onDragStart={drag({ kind: 'sticker', src: s.src })} onClick={() => p.onSticker(s)} title={s.label} aria-label={`Add ${s.label} sticker`}>
                      <img src={s.src} alt="" draggable={false} />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}

        {p.tab === 'notes' && (
          <>
            <section className="box-section">
              <div className="label-row">
                Paper <span>Double-click a note on the board to write</span>
              </div>
              <ul className="paper-grid">
                {(Object.keys(NOTE_SIZES) as NotePaper[]).map((k) => (
                  <li key={k}>
                    <button draggable onDragStart={drag({ kind: 'note', paper: k })} onClick={() => p.onNote(k)} aria-label={`Add ${NOTE_SIZES[k].label}`}>
                      <span className={`paper-swatch note note-${k}`} />
                      <span className="paper-name">{NOTE_SIZES[k].label}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
            <section className="box-section">
              <div className="label-row">
                Washi tape <span>Rotate it to cross a corner</span>
              </div>
              <ul className="tape-grid">
                {TAPES.map((t) => (
                  <li key={t.pattern}>
                    <button draggable onDragStart={drag({ kind: 'tape', pattern: t.pattern })} onClick={() => p.onTape(t.pattern)} aria-label={`Add ${t.label} tape`} title={t.label}>
                      <span className={`tape tape-${t.pattern}`} />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          </>
        )}
      </div>
      {over && <div className="box-drop">Drop photos into the box</div>}
    </aside>
  );
}
