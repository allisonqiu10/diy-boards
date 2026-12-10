import { useRef, useState } from 'react';
import type { DragEvent, KeyboardEvent } from 'react';
import type { Attach, BoxPhoto, NotePaper, PhotoFormat, UserSticker } from '../types';
import { HANGERS } from '../catalog';
import { altFor } from '../alt';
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
  /** phones and tablets: the box becomes a drawer along the bottom */
  compact: boolean;
  open: boolean;
  setOpen: (open: boolean) => void;
  /** photos are being read and shrunk */
  adding: boolean;
  box: BoxPhoto[];
  used: Set<string>;
  tab: Tab;
  setTab: (t: Tab) => void;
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

  const shut = p.compact && !p.open;
  const onTabKey = (e: KeyboardEvent) => {
    const i = tabs.findIndex((t) => t.id === p.tab);
    const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const next = tabs[(to + tabs.length) % tabs.length].id;
    p.setTab(next);
    document.getElementById(`tab-${next}`)?.focus();
  };

  const tabs: { id: Tab; label: string }[] = [
    { id: 'photos', label: 'Photos' },
    { id: 'frames', label: 'Frames' },
    { id: 'stickers', label: 'Stickers' },
    { id: 'notes', label: 'Notes' },
  ];

  return (
    <aside
      className={`memory-box ${over ? 'is-over' : ''} ${shut ? 'is-shut' : ''}`}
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
      {p.compact ? (
        <h2 className="drawer-head">
          <button aria-expanded={p.open} aria-controls="memory-box-body" onClick={() => p.setOpen(!p.open)}>
            <span className="drawer-title">Memory box</span>
            {shut && <span className="drawer-count">{p.box.length ? `${pinnedCount} of ${p.box.length} pinned` : 'Add photos'}</span>}
            <Icon name={p.open ? 'down' : 'up'} size={18} />
          </button>
        </h2>
      ) : (
        <div className="box-head">
          <h2>Memory box</h2>
          <p>Store your memories here until you pin them!</p>
        </div>
      )}

      <div className="box-inner" id="memory-box-body" hidden={shut}>
      <div className="tabs" role="tablist" aria-label="Memory box" onKeyDown={onTabKey}>
        {tabs.map((t) => (
          <button key={t.id} id={`tab-${t.id}`} role="tab" aria-selected={p.tab === t.id} aria-controls="tab-panel" tabIndex={p.tab === t.id ? 0 : -1}
            className={`tab ${p.tab === t.id ? 'is-on' : ''}`} onClick={() => p.setTab(t.id)}>
            {t.label}
          </button>
        ))}
      </div>

      <div className="box-body" id="tab-panel" role="tabpanel" aria-labelledby={`tab-${p.tab}`}>
        {/* ---------------- photos ---------------- */}
        {p.tab === 'photos' && (
          <>
            <input ref={file} type="file" accept="image/*" multiple hidden aria-label="Add photos"
              onChange={(e) => {
                if (e.target.files?.length) p.onUpload(e.target.files);
                e.target.value = '';
              }}
            />

            {p.box.length === 0 ? (
              <button className="box-empty" disabled={p.adding} onClick={() => file.current?.click()}>
                <Icon name="upload" size={22} />
                <strong>Your memory box is empty</strong>
                <span>Add the photos you’re thinking about. They’ll wait here until you decide which ones earn a spot on the board.</span>
                <span className="btn btn-dark btn-sm">{p.adding ? 'Adding…' : 'Choose photos'}</span>
              </button>
            ) : (
              <>
                <div className="box-row">
                  <span className="box-count">
                    <strong>{pinnedCount}</strong> of {p.box.length} pinned
                  </span>
                  <button className="btn btn-ghost btn-sm" disabled={p.adding} onClick={() => file.current?.click()}>
                    <Icon name="upload" size={15} /> {p.adding ? 'Adding…' : 'Add photos'}
                  </button>
                </div>

                {p.fillTarget && stripPick === null ? (
                  <div className="strip-banner" role="status">
                    <strong>Choose a photo to put it in the selected frame</strong>
                  </div>
                ) : stripPick === null ? null : (
                  <div className="strip-banner" role="status">
                    <strong>Choose 2–4 photos for the strip</strong>
                    <span>{stripPick.length} chosen</span>
                  </div>
                )}

                <ul className="box-grid">
                  {p.box.map((b) => {
                    const on = p.used.has(b.src);
                    const what = altFor(b.src, b.alt) || b.name;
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
                          aria-label={stripPick ? `Choose for the strip: ${what}` : p.fillTarget ? `Put in the selected frame: ${what}` : `Pin to the board: ${what}${on ? '. On board' : ''}`}
                          aria-pressed={stripPick ? pickIdx >= 0 : undefined}
                          title={stripPick ? 'Choose for the strip' : 'Click, or drag onto the board or into a frame'}
                        >
                          <img src={b.src} alt="" loading="lazy" decoding="async" draggable={false} />
                          {on && stripPick === null && <span className="pinned-tag">On board</span>}
                          {pickIdx >= 0 && <span className="pick-num">{pickIdx + 1}</span>}
                        </button>
                        {stripPick === null && (
                          <button className="box-remove" onClick={() => p.onRemove(b.id)} aria-label={`Remove from memory box: ${what}`} title="Remove from box">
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
              Empty frames <span>Place one, then choose photos to fill it</span>
            </div>
            <ul className="frame-grid">
              {FRAMES.map((f) => (
                <li key={f.id}>
                  <button draggable onDragStart={drag({ kind: 'frame', frame: f.id })} onClick={() => p.onFrame(f.id)}>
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
              <input ref={stickerFile} type="file" accept="image/*" multiple hidden aria-label="Make a sticker from a photo"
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
                  <span>Upload a photo of a ticket, a keychain or your friends, and each thing in it becomes its own sticker.</span>
                </button>
              )}
              {p.stickers.length > 0 && (
                <ul className="sticker-grid">
                  {p.stickers.map((s, i) => (
                    <li key={s.id} className="user-sticker">
                      <button draggable onDragStart={drag({ kind: 'sticker', id: s.id })} onClick={() => p.onSticker(s)} aria-label={`Add sticker ${i + 1} to the board`} title="Click or drag onto the board">
                        <img src={s.src} alt="" draggable={false} />
                      </button>
                      <button className="box-remove" onClick={() => p.onRemoveSticker(s.id)} aria-label={`Delete sticker ${i + 1}`} title="Delete sticker">
                        <Icon name="x" size={12} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="box-section">
              <div className="label-row">
                Pins & clips <span>{p.hangTarget ? 'Choose one to hang the selected item' : 'Select a photo on the board first, then choose one'}</span>
              </div>
              <ul className="hanger-grid">
                {HANGERS.map((h) => (
                  <li key={h.id}>
                    <button
                      draggable
                      onDragStart={drag({ kind: 'hanger', attach: h.id })}
                      onClick={() => p.onHanger(h.id)}
                      className={p.hangTarget === h.id ? 'is-on' : ''}
                      aria-label={`Hang with: ${h.label}`}
                      aria-pressed={p.hangTarget === h.id}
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
              Paper <span>Pick one and start writing</span>
            </div>
            <ul className="paper-grid">
              {(Object.keys(NOTE_SIZES) as NotePaper[]).map((k) => (
                <li key={k}>
                  <button draggable onDragStart={drag({ kind: 'note', paper: k })} onClick={() => p.onNote(k)}>
                    <span className={`paper-swatch note note-${k}`} aria-hidden />
                    <span className="paper-name">{NOTE_SIZES[k].label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
      </div>
      {over && <div className="box-drop">{p.tab === 'stickers' ? 'Drop a photo to make stickers' : 'Drop photos into the box'}</div>}
    </aside>
  );
}
