import { useEffect, useRef, useState } from 'react';
import type { Board, Surface } from '../types';
import { EXAMPLE_ID, deleteBoard, listBoards, restoreSamples, saveBoard } from '../store';
import { BoardSurface, useFitScale } from '../components/BoardSurface';
import { Icon } from '../components/Icon';
import { SiteNav } from '../components/SiteNav';
import { Modal } from '../components/Modal';
import { SURFACES } from '../catalog';
import { SURFACE_BASE, texture } from '../textures';
import { uid } from '../geometry';
import { useMedia, useScreen } from '../hooks';
import { Missing } from './Missing';
import { go, href } from '../App';

export function BoardPreview({ board }: { board: Board }) {
  const { box, scale } = useFitScale();
  return (
    <div className="preview" ref={box} aria-hidden>
      <BoardSurface surface={board.surface} elements={board.elements} stateFor={() => ({ lazy: true })} style={{ transform: `scale(${scale})` }} className="preview-board" />
    </div>
  );
}

export function Shelf() {
  const [boards, setBoards] = useState<Board[] | null>(null);
  const [creating, setCreating] = useState<Surface | null>(null);
  const [removing, setRemoving] = useState<Board | null>(null);

  const [failed, setFailed] = useState(false);
  useScreen('');

  const load = () => listBoards().then(setBoards).catch(() => setFailed(true));
  useEffect(() => {
    load();
  }, []);

  if (failed) return <Missing kind="error" />;

  return (
    <>
    <SiteNav here="home" />
    <main className="home">
      <HeroWheel onPick={(sf) => setCreating(sf)} />

      <section className="shelf" aria-labelledby="past-title">
        <h2 className="past-title" id="past-title">past boards</h2>
        {!boards && <p className="shelf-empty" role="status">Getting your boards…</p>}
        <div className="wall">
        {boards?.map((b, i) => (
          <article className="hung" key={b.id} aria-labelledby={`t-${b.id}`} style={{ ['--tilt' as string]: `${[-0.7, 0.5, -0.3, 0.8][i % 4]}deg` }}>
            <a className="hung-board" href={href.view(b.id)} aria-label={`Look back at ${b.title}`}>
              <span className="hung-nail" aria-hidden />
              <BoardPreview board={b} />
            </a>
            <div className="hung-meta">
              <div>
                <h3 id={`t-${b.id}`}>{b.title}</h3>
                {b.date && <p className="hung-date">{b.date}</p>}
                <p>{b.id === EXAMPLE_ID && 'Example board · '}{count(b)}</p>
              </div>
              <div className="hung-actions">
                <a className="btn btn-ghost btn-sm" href={href.edit(b.id)} aria-label={`Edit ${b.title}`}>
                  <Icon name="edit" size={15} /> Edit
                </a>
                <button className="btn btn-icon btn-sm" onClick={() => setRemoving(b)} aria-label={`Take down ${b.title}`} title="Take down board">
                  <Icon name="trash" size={15} />
                </button>
              </div>
            </div>
          </article>
        ))}

        {boards && (
          <div className="hung hung-new">
            <button className="new-frame" onClick={() => setCreating('sky')}>
              <span className="new-frame-inner">
                <Icon name="plus" size={22} />
                <strong>Hang a new board</strong>
                <span>36 × 24 in, ready for whatever you choose to keep</span>
              </span>
            </button>
          </div>
        )}
        </div>

      {boards && boards.length === 0 && (
        <p className="shelf-empty">
          No boards on the wall yet.{' '}
          <button className="link" onClick={() => restoreSamples().then(load).catch(() => setFailed(true))}>Bring back the example board</button>
        </p>
      )}
      </section>

      {creating && <NewBoard initial={creating} onClose={() => setCreating(null)} />}
      {removing && (
        <Modal title="Take down this board?" onClose={() => setRemoving(null)}>
          <p className="modal-copy">
            “{removing.title}” and the photos in its memory box will be removed from this browser. This can’t be undone.
          </p>
          <div className="modal-actions">
            <button className="btn btn-ghost" data-autofocus onClick={() => setRemoving(null)}>Keep it</button>
            <button
              className="btn btn-danger"
              onClick={async () => {
                await deleteBoard(removing.id).catch(() => setFailed(true));
                await load(); // the card goes first, so focus doesn't return to its button
                setRemoving(null);
              }}
            >
              Take it down
            </button>
          </div>
        </Modal>
      )}
    </main>
    </>
  );
}

function count(b: Board) {
  const photos = b.elements.filter((e) => e.type === 'photo' || e.type === 'strip').length;
  if (!b.elements.length) return 'Nothing pinned yet';
  const others = b.elements.length - photos;
  return `${photos} photo${photos === 1 ? '' : 's'} · ${others} keepsake${others === 1 ? '' : 's'}`;
}

function NewBoard({ initial, onClose }: { initial: Surface; onClose: () => void }) {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [surface, setSurface] = useState<Surface>(initial);
  const [error, setError] = useState(false);
  const saving = useRef(false);

  const create = async () => {
    if (saving.current) return; // a double-click still makes one board
    saving.current = true;
    const now = Date.now();
    const b: Board = { id: uid(), title: title.trim() || 'Untitled board', date: date.trim(), surface, elements: [], box: [], createdAt: now, updatedAt: now };
    try {
      await saveBoard(b);
      go.edit(b.id);
    } catch {
      saving.current = false;
      setError(true);
    }
  };

  return (
    <Modal title="Hang a new board" onClose={onClose}>
      <form
        className="new-form"
        onSubmit={(e) => {
          e.preventDefault();
          create();
        }}
      >
        <label className="field">
          <span>What is this board about?</span>
          <input data-autofocus value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Summer Memories" maxLength={60} />
        </label>
        <label className="field">
          <span>
            When <em>(optional)</em>
          </span>
          <input value={date} onChange={(e) => setDate(e.target.value)} placeholder="Summer 2025" maxLength={40} />
        </label>
        <fieldset className="field">
          <legend>Surface</legend>
          <div className="surface-pick">
            {SURFACES.map((s) => (
              <label key={s.id} className={`surface-opt ${surface === s.id ? 'is-on' : ''}`}>
                <input type="radio" name="surface" value={s.id} checked={surface === s.id} onChange={() => setSurface(s.id)} />
                <span className="surface-chip" style={{ backgroundColor: SURFACE_BASE[s.id], backgroundImage: `url(${texture(s.id)})` }} />
                <strong>{s.label}</strong>
                <small>{s.note}</small>
              </label>
            ))}
          </div>
        </fieldset>
        {error && <p className="form-error" role="alert">This browser couldn’t save a new board. Its storage may be full or blocked.</p>}
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary">Hang it up</button>
        </div>
      </form>
    </Modal>
  );
}

// Cork leads, like the board you'd hang on a real wall.
const SLIDES = [...SURFACES.filter((s) => s.id === 'cork'), ...SURFACES.filter((s) => s.id !== 'cork')];

const STEP = 36; // degrees between boards on the wheel
const SLIDE = 1.12; // on phones, the distance between boards, in board widths
const N = SLIDES.length;
/** Signed distance from the wheel's current position, wrapped so the wheel spins forever. */
const wrap = (d: number) => ((((d + N / 2) % N) + N) % N) - N / 2;

/**
 * The boards hang on a big wheel whose hub sits off the right edge of the page.
 * Scrolling (or dragging, swiping, arrow keys) spins it: the next board swings up from
 * the bottom right while the current one rises out of view. Only one board shows at rest.
 * On phones the boards sit side by side instead, and slide with the finger.
 */
function HeroWheel({ onPick }: { onPick: (s: Surface) => void }) {
  const [pos, setPos] = useState(0);
  const [dragging, setDragging] = useState(false);
  const drag = useRef<{ x: number; y: number; pos: number; moved: boolean } | null>(null);
  const wheelAcc = useRef(0);
  const wheelTimer = useRef<number>();
  const wheelLock = useRef(0);
  const wheelEl = useRef<HTMLDivElement>(null);
  const at = ((Math.round(pos) % N) + N) % N;
  const atRef = useRef(at);
  atRef.current = at;
  const slides = useMedia('(max-width: 720px)'); // keep in step with styles.css
  const spin = (by: number) => setPos((p) => Math.round(p) + by);

  // The button you were on swings away, so focus follows the wheel to the new front board.
  useEffect(() => {
    const w = wheelEl.current;
    if (w?.contains(document.activeElement)) w.querySelector<HTMLElement>('.is-front')?.focus({ preventScroll: true });
  }, [at]);

  useEffect(() => {
    const el = wheelEl.current;
    if (!el) return;
    // Scrolling over the board spins it one board per gesture; trackpad momentum is ignored
    // until the spin settles. Past the first or last surface, scrolling moves the page again,
    // so the wheel never traps anyone who just wants to reach their boards.
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) return; // pinching to zoom the page
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      const now = Date.now();
      if (now >= wheelLock.current && atRef.current === (delta > 0 ? N - 1 : 0)) return;
      e.preventDefault();
      if (now < wheelLock.current) {
        wheelLock.current = Math.max(wheelLock.current, now + 220); // still the same swipe's momentum
        return;
      }
      wheelAcc.current += delta;
      clearTimeout(wheelTimer.current);
      wheelTimer.current = window.setTimeout(() => (wheelAcc.current = 0), 160);
      if (Math.abs(wheelAcc.current) > 40) {
        spin(wheelAcc.current > 0 ? 1 : -1);
        wheelAcc.current = 0;
        wheelLock.current = Date.now() + 750;
      }
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  /** How far to drag for one board. On phones that's exactly one board along, so it stays under the finger. */
  const unit = () => {
    const el = wheelEl.current;
    if (slides) return (el?.querySelector<HTMLElement>('.wheel-board')?.offsetWidth ?? 320) * SLIDE;
    return (el?.offsetHeight ?? 600) * 0.55;
  };

  return (
    <section className="hero" aria-labelledby="site-title">
      <div className="hero-text">
        <h1 className="hero-title" id="site-title" tabIndex={-1}>diy board</h1>
        <p className="hero-sub">create your own memory board</p>
      </div>

      <div
        ref={wheelEl}
        className={`wheel ${dragging ? 'is-dragging' : ''}`}
        role="group"
        aria-label="Start a new board. Arrow keys change the surface."
        onKeyDown={(e) => {
          if (e.metaKey || e.ctrlKey || e.altKey) return; // the browser's own shortcuts, like back
          if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); spin(1); }
          if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); spin(-1); }
        }}
        onPointerDown={(e) => {
          drag.current = { x: e.clientX, y: e.clientY, pos, moved: false };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d) return;
          if (!e.buttons) return void (drag.current = null); // let go somewhere off the board
          const dx = e.clientX - d.x, dy = e.clientY - d.y;
          // touch: only sideways swipes spin (vertical ones scroll the page); mouse: either way
          const delta = e.pointerType === 'mouse' ? (Math.abs(dy) > Math.abs(dx) ? dy : dx) : dx;
          if (!d.moved && Math.abs(delta) > 6) {
            d.moved = true;
            setDragging(true);
            e.currentTarget.setPointerCapture(e.pointerId);
          }
          if (d.moved) setPos(d.pos - delta / unit());
        }}
        onPointerUp={() => {
          const d = drag.current;
          drag.current = null;
          if (d?.moved) {
            setDragging(false);
            // a short flick is enough to bring the next board round
            setPos((p) => (Math.abs(p - d.pos) > 0.12 && Math.abs(p - d.pos) < 0.5 ? Math.round(d.pos) + Math.sign(p - d.pos) : Math.round(p)));
          }
        }}
        onPointerCancel={() => {
          drag.current = null;
          setDragging(false);
          setPos((p) => Math.round(p));
        }}
      >
        {SLIDES.map((sf, i) => {
          const d = wrap(i - pos);
          const front = i === at;
          // only the front board shows at rest
          const fade = slides ? (Math.abs(d) < 1.5 ? 1 : 0) : Math.max(0, 1 - Math.abs(d) * 1.15);
          return (
            <button
              key={sf.id}
              className={`wheel-board ${front ? 'is-front' : ''}`}
              style={{ transform: slides ? `translateX(${d * SLIDE * 100}%)` : `rotate(${-d * STEP}deg)`, opacity: fade, zIndex: 10 - Math.round(Math.abs(d)) }}
              tabIndex={front ? 0 : -1}
              aria-hidden={!front}
              aria-label={`Start a ${sf.label.toLowerCase()} board`}
              onClick={() => {
                if (drag.current?.moved || dragging) return;
                if (front) onPick(sf.id);
              }}
            >
              <span className={`hero-cork surface-${sf.id}`} style={{ backgroundColor: SURFACE_BASE[sf.id], backgroundImage: `url(${texture(sf.id)})` }}>
                <span className="hero-cta">
                  <Icon name="plus" size={18} /> start a {sf.label.toLowerCase()} board
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
