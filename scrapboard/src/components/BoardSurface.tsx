import { forwardRef, useLayoutEffect, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import type { El, Surface } from '../types';
import { BOARD_H, BOARD_W, FRAME } from '../geometry';
import { SURFACE_BASE, texture } from '../textures';
import { ElementView } from './ElementView';
import type { Editing } from './ElementView';

interface Props {
  surface: Surface;
  elements: El[];
  /** per-element view state, used by the editor and viewer */
  stateFor?: (el: El) => { flipped?: boolean; editing?: Editing; lifted?: boolean; fresh?: boolean; selected?: boolean; interactive?: boolean; lazy?: boolean };
  interactive?: boolean;
  onText?: (id: string, field: 'text' | 'caption' | 'back', value: string) => void;
  onDoneEditing?: () => void;
  children?: ReactNode;
  /** drawn above the board without being clipped by it (selection handles) */
  overlay?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

/** The framed physical board at its native size (1440 × 960 + frame). */
export const BoardSurface = forwardRef<HTMLDivElement, Props>(function BoardSurface(
  { surface, elements, stateFor, interactive, onText, onDoneEditing, children, overlay, className, style },
  ref,
) {
  return (
    <div className={`board-frame ${className ?? ''}`} style={{ width: BOARD_W + FRAME * 2, height: BOARD_H + FRAME * 2, ...style }}>
      <div
        ref={ref}
        className={`board-surface surface-${surface}`}
        style={{ width: BOARD_W, height: BOARD_H, backgroundColor: SURFACE_BASE[surface], backgroundImage: `url(${texture(surface)})` }}
      >
        {elements.map((el, i) => (
          <ElementView
            key={el.id}
            el={el}
            z={i + 1}
            interactive={interactive}
            {...stateFor?.(el)}
            onText={onText ? (f, v) => onText(el.id, f, v) : undefined}
            onDoneEditing={onDoneEditing}
          />
        ))}
        <div className="surface-vignette" />
        {children}
      </div>
      {overlay && (
        <div className="board-overlay no-export" style={{ left: FRAME, top: FRAME, width: BOARD_W, height: BOARD_H }}>
          {overlay}
        </div>
      )}
    </div>
  );
});

/** Scales a native-size board to fit whatever box it is placed in. */
export function useFitScale(pad = 0) {
  // a callback ref, so measuring starts whenever the box actually mounts
  const [node, setNode] = useState<HTMLElement | null>(null);
  const [scale, setScale] = useState(0.5);
  useLayoutEffect(() => {
    if (!node) return;
    const measure = () => {
      const r = node.getBoundingClientRect();
      const k = Math.min((r.width - pad * 2) / (BOARD_W + FRAME * 2), (r.height - pad * 2) / (BOARD_H + FRAME * 2));
      setScale(Math.max(0.1, k));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(node);
    return () => ro.disconnect();
  }, [node, pad]);
  return { box: setNode as (n: HTMLElement | null) => void, scale };
}
