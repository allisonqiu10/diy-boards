import { useEffect, useRef, useState } from 'react';
import type { Board, El } from '../types';
import { getBoard } from '../store';
import { BoardSurface, useFitScale } from '../components/BoardSurface';
import { ElementView } from '../components/ElementView';
import { Icon } from '../components/Icon';
import { BOARD_H, BOARD_W, FRAME, baseSize } from '../geometry';
import { exportBoard } from '../exportBoard';
import { describe } from '../alt';
import { Dialog } from '../components/Modal';
import { useScreen } from '../hooks';
import { Missing } from './Missing';
import { href } from '../App';

/** Looking back: the finished board, no tools — just the objects. */
export function Viewer({ id }: { id: string }) {
  const [board, setBoard] = useState<Board | null | 'error' | undefined>(undefined);
  const [focus, setFocus] = useState<El | null>(null);
  const [exporting, setExporting] = useState(false);
  const [status, setStatus] = useState('');
  const surfaceRef = useRef<HTMLDivElement>(null);
  const { box, scale } = useFitScale(8);

  useEffect(() => {
    getBoard(id)
      .then((b) => setBoard(b ?? null))
      .catch(() => setBoard('error'));
  }, [id]);
  useScreen(board && board !== 'error' ? board.title : null);

  if (board === undefined) return <p className="loading" role="status">Getting your board…</p>;
  if (board === null) return <Missing kind="board" />;
  if (board === 'error') return <Missing kind="error" />;

  const opens = (el: El) => el.type !== 'tape' && el.type !== 'sticker';
  const pick = (e: React.SyntheticEvent) => {
    const node = (e.target as HTMLElement).closest('[data-id]');
    const el = node && board.elements.find((x) => x.id === node.getAttribute('data-id'));
    if (el && opens(el)) setFocus(el);
  };

  return (
    <div className="viewer">
      <header className="viewer-top">
        <a className="btn btn-ghost" href={href.shelf}>
          <Icon name="back" size={16} /> My boards
        </a>
        <div className="viewer-title">
          <h1 tabIndex={-1}>{board.title}</h1>
          {board.date && <p>{board.date}</p>}
        </div>
        <div className="viewer-actions">
          <button
            className="btn btn-ghost"
            disabled={exporting}
            onClick={async () => {
              setExporting(true);
              setStatus('');
              try {
                await exportBoard(surfaceRef.current!.parentElement!, board.title);
                setStatus('Saved as an image. Check your downloads.');
              } catch {
                setStatus('This board couldn’t be saved as an image. Check your connection and try again.');
              }
              setExporting(false);
            }}
          >
            <Icon name="download" size={16} /> {exporting ? 'Exporting…' : 'Save image'}
          </button>
          <a className="btn btn-dark" href={href.edit(board.id)}>
            <Icon name="edit" size={16} /> Edit board
          </a>
        </div>
      </header>

      <main className="viewer-stage" ref={box}>
        <div className="board-holder" style={{ width: (BOARD_W + FRAME * 2) * scale, height: (BOARD_H + FRAME * 2) * scale }}>
          <div
            className="board-scale"
            style={{ transform: `scale(${scale})` }}
            onClick={pick}
            onKeyDown={(e) => {
              if (e.key !== 'Enter' && e.key !== ' ') return;
              e.preventDefault();
              pick(e);
            }}
          >
            <BoardSurface ref={surfaceRef} surface={board.surface} elements={board.elements} stateFor={(el) => ({ interactive: opens(el) })} className="is-viewing" />
          </div>
        </div>
      </main>
      <p className="viewer-hint" role="status">
        {status || (board.elements.length ? 'Choose a photo or note to pick it up and turn it over.' : 'Nothing pinned yet. Edit this board to add your first memory.')}
      </p>

      {focus && <Focus el={focus} onClose={() => setFocus(null)} />}
    </div>
  );
}

function Focus({ el, onClose }: { el: El; onClose: () => void }) {
  const [flipped, setFlipped] = useState(false);
  const { w, h } = baseSize(el);
  const narrow = window.innerWidth < 720;
  const k = Math.min((window.innerHeight * 0.66) / h, (window.innerWidth * (narrow ? 0.84 : 0.62)) / w, 3.2);
  const hasBack = el.type === 'photo' || el.type === 'strip' || el.type === 'note';
  const big = { ...el, x: 0, y: 0, rot: el.rot * 0.25, scale: k } as El;
  const back = 'back' in el && el.back ? `On the back: ${el.back}` : 'Nothing is written on the back.';

  return (
    <Dialog className="focus-scrim" onClose={onClose} label={describe(el)}>
      <div className="focus-obj" onClick={() => hasBack && setFlipped((f) => !f)}>
        <ElementView el={big} z={1} flipped={flipped} />
      </div>
      <p className="sr-only" role="status">{flipped ? back : ''}</p>
      <div className="focus-bar">
        {hasBack && (
          <button className="btn btn-light" data-autofocus onClick={() => setFlipped((f) => !f)}>
            <Icon name="flip" size={16} /> {flipped ? 'Turn to the front' : 'Turn it over'}
          </button>
        )}
        <button className="btn btn-light" onClick={onClose}>
          Put it back
        </button>
      </div>
    </Dialog>
  );
}
