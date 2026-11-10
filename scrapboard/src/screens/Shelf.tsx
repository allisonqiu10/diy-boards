import { useEffect, useState } from 'react';
import type { Board, Surface } from '../types';
import { deleteBoard, listBoards, restoreSamples, saveBoard } from '../store';
import { BoardSurface, useFitScale } from '../components/BoardSurface';
import { Icon } from '../components/Icon';
import { Modal } from '../components/Modal';
import { SURFACES } from '../catalog';
import { SURFACE_BASE, texture } from '../textures';
import { uid } from '../geometry';
import { go } from '../App';

export function BoardPreview({ board }: { board: Board }) {
  const { box, scale } = useFitScale();
  return (
    <div className="preview" ref={box}>
      <BoardSurface surface={board.surface} elements={board.elements} style={{ transform: `scale(${scale})` }} className="preview-board" />
    </div>
  );
}

export function Shelf() {
  const [boards, setBoards] = useState<Board[] | null>(null);
  const [creating, setCreating] = useState(false);
  const [removing, setRemoving] = useState<Board | null>(null);

  const load = () => listBoards().then(setBoards);
  useEffect(() => {
    load();
  }, []);

  return (
    <div className="shelf">
      <header className="shelf-top">
        <div className="wordmark">
          <span className="wordmark-pin" aria-hidden />
          Pinned
        </div>
        <button className="btn btn-dark" onClick={() => setCreating(true)}>
          <Icon name="plus" /> New board
        </button>
      </header>

      <section className="shelf-intro">
        <h1>
          My <em>scrapboards</em>
        </h1>
        <p>The memories you chose to keep, arranged the way you remember them.</p>
      </section>

      <section className="wall" aria-label="Your boards">
        {boards?.map((b, i) => (
          <article className="hung" key={b.id} style={{ ['--tilt' as string]: `${[-0.7, 0.5, -0.3, 0.8][i % 4]}deg` }}>
            <button className="hung-board" onClick={() => go.view(b.id)} aria-label={`Look back at ${b.title}`}>
              <span className="hung-nail" aria-hidden />
              <BoardPreview board={b} />
            </button>
            <div className="hung-meta">
              <div>
                <h2>{b.title}</h2>
                {b.date && <p className="hung-date">{b.date}</p>}
                <p>{count(b)}</p>
              </div>
              <div className="hung-actions">
                <button className="btn btn-ghost btn-sm" onClick={() => go.edit(b.id)}>
                  <Icon name="edit" size={15} /> Edit
                </button>
                <button className="btn btn-icon btn-sm" onClick={() => setRemoving(b)} aria-label={`Take down ${b.title}`} title="Take down board">
                  <Icon name="trash" size={15} />
                </button>
              </div>
            </div>
          </article>
        ))}

        {boards && (
          <article className="hung hung-new">
            <button className="new-frame" onClick={() => setCreating(true)}>
              <span className="new-frame-inner">
                <Icon name="plus" size={22} />
                <strong>Hang a new board</strong>
                <span>36 × 24 in, ready for whatever you choose to keep</span>
              </span>
            </button>
          </article>
        )}
      </section>

      {boards && boards.length === 0 && (
        <p className="shelf-empty">
          No boards on the wall yet.{' '}
          <button className="link" onClick={() => restoreSamples().then(load)}>Bring back the sample boards</button>
        </p>
      )}

      <footer className="shelf-foot">
        Saved in this browser only — your boards stay with you.
        {boards && boards.length > 0 && !boards.some((b) => b.id.startsWith('sample-')) && (
          <> · <button className="link" onClick={() => restoreSamples().then(load)}>Restore sample boards</button></>
        )}
      </footer>

      {creating && <NewBoard onClose={() => setCreating(false)} />}
      {removing && (
        <Modal title="Take down this board?" onClose={() => setRemoving(null)}>
          <p className="modal-copy">
            “{removing.title}” and the photos in its memory box will be removed from this browser. This can’t be undone.
          </p>
          <div className="modal-actions">
            <button className="btn btn-ghost" onClick={() => setRemoving(null)}>Keep it</button>
            <button
              className="btn btn-danger"
              onClick={async () => {
                await deleteBoard(removing.id);
                setRemoving(null);
                load();
              }}
            >
              Take it down
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

function count(b: Board) {
  const photos = b.elements.filter((e) => e.type === 'photo' || e.type === 'strip').length;
  if (!b.elements.length) return 'Nothing pinned yet';
  return `${photos} photo${photos === 1 ? '' : 's'} · ${b.elements.length - photos} keepsakes`;
}

function NewBoard({ onClose }: { onClose: () => void }) {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [surface, setSurface] = useState<Surface>('cork');

  const create = async () => {
    const now = Date.now();
    const b: Board = { id: uid(), title: title.trim() || 'Untitled board', date: date.trim(), surface, elements: [], box: [], createdAt: now, updatedAt: now };
    await saveBoard(b);
    go.edit(b.id);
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
          <input autoFocus value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Summer Memories" maxLength={60} />
        </label>
        <label className="field">
          <span>
            When <em>(optional)</em>
          </span>
          <input value={date} onChange={(e) => setDate(e.target.value)} placeholder="Summer 2025" maxLength={40} />
        </label>
        <fieldset className="field">
          <span>Surface</span>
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
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary">Hang it up</button>
        </div>
      </form>
    </Modal>
  );
}
