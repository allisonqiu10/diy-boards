import { useRef, useState } from 'react';
import type { DragEvent } from 'react';
import type { Attach, BoxPhoto, NotePaper, PhotoFormat, UserSticker } from '../types';
import { HANGERS } from '../catalog';
import { CAMERA, NOTE_SIZES } from '../geometry';
import type { StickerStatus } from '../stickerize';
import { Icon } from '../components/Icon';

export type Tab = 'photos' | 'frames' | 'stickers' | 'notes';
export type FrameKind = PhotoFormat | 'strip';
export type DragPayload =
  | { kind: 'photo'; id: string }
  | { kind: 'sticker'; id: string }
  | { kind: 'note'; paper: NotePaper }
  | { kind: 'frame'; frame: FrameKind }
  | { kind: 'hanger'; attach: Attach };

export const DRAG_MIME = 'application/x-pinned';

interface Props {
  box: BoxPhoto[];
  used: Set<string>;
  tab: Tab;
  setTab: (t: Tab) => void;
  format: PhotoFormat;
  setFormat: (f: PhotoFormat) => void;
  /** a frame with an empty slot is selected, so clicking a photo fills it */
  fillTarget: boolean;
  /** something that can be hung up is selected */
  hangTarget: Attach | null;
  onUpload: (files: FileList | File[]) => void;
  onRemove: (id: string) => void;
  onPhoto: (p: BoxPhoto) => void;
  onStrip: (ps: BoxPhoto[]) => void;
  onFrame: (f: FrameKind) => void;
  stickers: UserSticker[];
  stickerJob: StickerStatus | null;
  onMakeSticker: (files: FileList | File[]) => void;
  onSticker: (s: UserSticker) => void;
  onRemoveSticker: (id: string) => void;
  onHanger: (a: Attach) => void;
  onNote: (p: NotePaper) => void;
}

const drag = (payload: DragPayload) => (e: DragEvent) => {
  e.dataTransfer.setData(DRAG_MIME, JSON.stringify(payload));
  e.dataTransfer.effectAllowed = 'copy';
};

const FORMATS: { id: PhotoFormat; label: string; size: string }[] = [
  { id: 'print', label: 'Print', size: '4×6' },
  { id: 'polaroid', label: 'Polaroid', size: '3.5×4.2' },
  { id: 'camera', label: 'Camera', size: 'digicam' },
  { id: 'postcard', label: 'Postcard', size: '6×4' },
];

const FRAMES: { id: FrameKind; label: string; note: string }[] = [
  { id: 'polaroid', label: 'Polaroid', note: 'Room to write underneath' },
  { id: 'strip', label: 'Photo strip', note: 'Three photo-booth frames' },
  { id: 'camera', label: 'Camera', note: 'Your photo on the screen' },
  { id: 'print', label: 'Print', note: 'A classic 4×6' },
  { id: 'postcard', label: 'Postcard', note: 'With a back to write on' },
];

function statusText(s: StickerStatus) {
  if (s.stage === 'loading') return s.progress > 0.02 ? `Getting the sticker cutter ready… ${Math.round(s.progress * 100)}%` : 'Getting the sticker cutter ready…';
  if (s.stage === 'cutting') return 'Cutting out what’s in your photo…';
  return 'Finding each item…';
}

export function MemoryBox(p: Props) {
  const file = useRef<HTMLInputElement>(null);
  const stickerFile = useRef<HTMLInputElement>(null);
  const [stripPick, setStripPick] = useState<string[] | null>(null);
  const [over, setOver] = useState(false);
  const pinnedCount = p.box.filter((b) => p.used.has(b.src)).length;

  const tabs: { id: Tab; label: string }[] = [
    { id: 'photos', label: 'Photos' },
    { id: 'frames', label: 'Frames' },
    { id: 'stickers', label: 'Stickers' },
    { id: 'notes', label: 'Notes' },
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
        if (p.tab === 'stickers') return p.onMakeSticker(e.dataTransfer.files);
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
        {/* ---------------- photos ---------------- */}
        {p.tab === 'photos' && (
          <>
            <input ref={file} type="file" accept="image/*" multiple hidden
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

                {p.fillTarget && stripPick === null ? (
                  <div className="strip-banner">
                    <strong>Click a photo to put it in the selected frame</strong>
                  </div>
                ) : stripPick === null ? (
                  <>
                    <div className="label-row">Frame new photos as</div>
                    <div className="seg-format" role="radiogroup" aria-label="Frame">
                      {FORMATS.map((f) => (
                        <button key={f.id} role="radio" aria-checked={p.format === f.id} className={p.format === f.id ? 'is-on' : ''} onClick={() => p.setFormat(f.id)}>
                          <span className={`fmt-glyph fmt-${f.id}`} aria-hidden />
                          {f.label}
                          <small>{f.size}</small>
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
                          aria-label={stripPick ? 'Choose for strip' : `Pin this photo to the board${on ? ' (already pinned)' : ''}`}
                          title={stripPick ? 'Choose for the strip' : 'Click, or drag onto the board or into a frame'}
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
                    <button className="btn btn-primary" disabled={stripPick.length < 2}
                      onClick={() => {
                        p.onStrip(stripPick.map((id) => p.box.find((b) => b.id === id)!));
                        setStripPick(null);
                      }}>
                      Print strip
                    </button>
                  </div>
                )}
              </>
            )}
          </>
        )}

        {/* ---------------- frames ---------------- */}
        {p.tab === 'frames' && (
          <section className="box-section">
            <div className="label-row">
              Empty frames <span>Place one, then drop photos in</span>
            </div>
            <ul className="frame-grid">
              {FRAMES.map((f) => (
                <li key={f.id}>
                  <button draggable onDragStart={drag({ kind: 'frame', frame: f.id })} onClick={() => p.onFrame(f.id)} aria-label={`Add an empty ${f.label} frame`}>
                    <span className={`frame-swatch frame-${f.id}`} aria-hidden>
                      {f.id === 'camera' && <img src={CAMERA.src} alt="" />}
                      {f.id === 'strip' && (<><i /><i /><i /></>)}
                    </span>
                    <strong>{f.label}</strong>
                    <small>{f.note}</small>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* ---------------- stickers ---------------- */}
        {p.tab === 'stickers' && (
          <>
            <section className="box-section">
              <div className="label-row">
                Your stickers <span>Cut out from your own photos</span>
              </div>
              <input ref={stickerFile} type="file" accept="image/*" multiple hidden
                onChange={(e) => {
                  if (e.target.files?.length) p.onMakeSticker(e.target.files);
                  e.target.value = '';
                }}
              />
              {p.stickerJob ? (
                <div className="sticker-make is-busy" role="status">
                  <span className="sticker-spinner" aria-hidden />
                  <strong>{statusText(p.stickerJob)}</strong>
                  {p.stickerJob.stage === 'loading' && (
                    <span className="meter wide"><span style={{ width: `${Math.round(p.stickerJob.progress * 100)}%` }} /></span>
                  )}
                </div>
              ) : (
                <button className="sticker-make" onClick={() => stickerFile.current?.click()}>
                  <Icon name="sticker" size={22} />
                  <strong>Make a sticker</strong>
                  <span>Upload a photo of anything — a ticket, a keychain, your friends — and it’ll cut out each thing in it.</span>
                </button>
              )}
              {p.stickers.length > 0 && (
                <ul className="sticker-grid">
                  {p.stickers.map((s) => (
                    <li key={s.id} className="user-sticker">
                      <button draggable onDragStart={drag({ kind: 'sticker', id: s.id })} onClick={() => p.onSticker(s)} aria-label="Add this sticker to the board" title="Click or drag onto the board">
                        <img src={s.src} alt="" draggable={false} />
                      </button>
                      <button className="box-remove" onClick={() => p.onRemoveSticker(s.id)} aria-label="Delete this sticker" title="Delete sticker">
                        <Icon name="x" size={12} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="box-section">
              <div className="label-row">
                Pins & clips <span>{p.hangTarget ? 'Click to hang the selected item' : 'Select a photo, or drag one onto it'}</span>
              </div>
              <ul className="hanger-grid">
                {HANGERS.map((h) => (
                  <li key={h.id}>
                    <button
                      draggable
                      onDragStart={drag({ kind: 'hanger', attach: h.id })}
                      onClick={() => p.onHanger(h.id)}
                      className={p.hangTarget === h.id ? 'is-on' : ''}
                      aria-label={`Hang with ${h.label}`}
                      title={h.label}
                    >
                      {h.img ? <img src={h.img} alt="" draggable={false} /> : <span className={`att-glyph att-${h.id}`} aria-hidden />}
                      <small>{h.label}</small>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          </>
        )}

        {/* ---------------- notes ---------------- */}
        {p.tab === 'notes' && (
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
        )}
      </div>
      {over && <div className="box-drop">{p.tab === 'stickers' ? 'Drop a photo to make stickers' : 'Drop photos into the box'}</div>}
    </aside>
  );
}
