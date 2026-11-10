import { useEffect, useRef, useState } from 'react';
import type { Board, El } from '../types';
import { getBoard } from '../store';
import { BoardSurface, useFitScale } from '../components/BoardSurface';
import { ElementView } from '../components/ElementView';
import { Icon } from '../components/Icon';
import { BOARD_H, BOARD_W, FRAME, baseSize } from '../geometry';
import { exportBoard } from '../exportBoard';
import { go } from '../App';

/** Looking back: the finished board, no tools — just the objects. */
export function Viewer({ id }: { id: string }) {
  const [board, setBoard] = useState<Board | null | undefined>(undefined);
  const [focus, setFocus] = useState<El | null>(null);
  const [exporting, setExporting] = useState(false);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const { box, scale } = useFitScale(8);

  useEffect(() => {
    getBoard(id).then((b) => setBoard(b ?? null));
  }, [id]);

  if (board === undefined) return <div className="loading">…</div>;
  if (board === null)
    return (
      <div className="missing">
        <p>This board isn’t on the wall anymore.</p>
        <button className="btn btn-dark" onClick={go.shelf}>Back to my boards</button>
      </div>
    );

  const pick = (e: React.MouseEvent) => {
    const node = (e.target as HTMLElement).closest('[data-id]');
    const el = node && board.elements.find((x) => x.id === node.getAttribute('data-id'));
    if (el && el.type !== 'tape' && el.type !== 'sticker') setFocus(el);
  };

  return (
    <div className="viewer">
      <header className="viewer-top">
        <button className="btn btn-ghost" onClick={go.shelf}>
          <Icon name="back" size={16} /> My boards
        </button>
        <div className="viewer-title">
          <h1>{board.title}</h1>
          {board.date && <p>{board.date}</p>}
        </div>
        <div className="viewer-actions">
          <button
            className="btn btn-ghost"
            disabled={exporting}
            onClick={async () => {
              setExporting(true);
              try {
                await exportBoard(surfaceRef.current!.parentElement!, board.title);
              } finally {
                setExporting(false);
              }
            }}
          >
            <Icon name="download" size={16} /> {exporting ? 'Exporting…' : 'Save image'}
          </button>
          <button className="btn btn-dark" onClick={() => go.edit(board.id)}>
            <Icon name="edit" size={16} /> Edit board
          </button>
        </div>
      </header>

      <main className="viewer-stage" ref={box}>
        <div className="board-holder" style={{ width: (BOARD_W + FRAME * 2) * scale, height: (BOARD_H + FRAME * 2) * scale }}>
          <div className="board-scale" style={{ transform: `scale(${scale})` }} onClick={pick} onKeyDown={(e) => e.key === 'Enter' && pick(e as unknown as React.MouseEvent)}>
            <BoardSurface ref={surfaceRef} surface={board.surface} elements={board.elements} interactive className="is-viewing" />
          </div>
        </div>
      </main>
      <p className="viewer-hint">
        {board.elements.length ? 'Click a photo or note to pick it up and turn it over.' : 'Nothing pinned yet — this board is waiting for you.'}
      </p>

      {focus && <Focus el={focus} onClose={() => setFocus(null)} />}
    </div>
  );
}

function Focus({ el, onClose }: { el: El; onClose: () => void }) {
  const [flipped, setFlipped] = useState(false);
  const { w, h } = baseSize(el);
  const k = Math.min((window.innerHeight * 0.66) / h, (window.innerWidth * 0.62) / w, 3.2);
  const hasBack = 'back' in el || el.type === 'photo' || el.type === 'strip';
  const big = { ...el, x: 0, y: 0, rot: el.rot * 0.25, scale: k } as El;

  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if ((e.key === ' ' || e.key === 'Enter') && hasBack) {
        e.preventDefault();
        setFlipped((f) => !f);
      }
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, [onClose, hasBack]);

  return (
    <div className="focus-scrim" onClick={onClose} role="dialog" aria-modal="true" aria-label="Memory, up close">
      <div className="focus-obj" onClick={(e) => { e.stopPropagation(); if (hasBack) setFlipped((f) => !f); }}>
        <ElementView el={big} z={1} flipped={flipped} />
      </div>
      <div className="focus-bar" onClick={(e) => e.stopPropagation()}>
        {hasBack && (
          <button className="btn btn-light" onClick={() => setFlipped((f) => !f)}>
            <Icon name="flip" size={16} /> {flipped ? 'Turn to the front' : 'Turn it over'}
          </button>
        )}
        <button className="btn btn-light" onClick={onClose}>
          Put it back
        </button>
      </div>
    </div>
  );
}
