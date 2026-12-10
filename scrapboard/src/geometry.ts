import type { El, NotePaper } from './types';

/** One inch of the physical board, in board pixels. */
export const PX_PER_IN = 40;
/** A 36 × 24 in pinboard, the size of the original. */
export const BOARD_W = 36 * PX_PER_IN;
export const BOARD_H = 24 * PX_PER_IN;
export const FRAME = 26;

/** The camera frame image, and where its screen sits (as fractions). */
export const CAMERA = { src: `${import.meta.env.BASE_URL}assets/frames/camera.png`, aspect: 900 / 514, screen: { left: 0.0944, top: 0.1304, width: 0.5933, height: 0.7879 } };

export const MIN_SCALE = 0.45;
export const MAX_SCALE = 2.4;

const IN = PX_PER_IN;

export const NOTE_SIZES: Record<NotePaper, { w: number; h: number; label: string }> = {
  index: { w: 5 * IN, h: 3 * IN, label: 'Index card' },
  sticky: { w: 3 * IN, h: 3 * IN, label: 'Sticky note' },
  torn: { w: 4 * IN, h: 5 * IN, label: 'Notebook page' },
  ticket: { w: 5.2 * IN, h: 2 * IN, label: 'Ticket stub' },
};

/** The object's real-world footprint before scaling. */
export function baseSize(el: El): { w: number; h: number } {
  switch (el.type) {
    case 'photo': {
      const portrait = el.aspect < 1;
      if (el.format === 'polaroid') return { w: 3.5 * IN, h: 4.25 * IN };
      if (el.format === 'camera') return { w: 6.4 * IN, h: (6.4 * IN) / CAMERA.aspect };
      if (el.format === 'postcard') return portrait ? { w: 4 * IN, h: 6 * IN } : { w: 6 * IN, h: 4 * IN };
      return portrait ? { w: 4 * IN, h: 6 * IN } : { w: 6 * IN, h: 4 * IN };
    }
    case 'strip':
      return { w: 2 * IN, h: 6.4 * IN };
    case 'sticker':
      return { w: el.bw, h: el.bw / el.aspect };
    case 'note':
      return NOTE_SIZES[el.paper];
    case 'tape':
      return { w: 3.2 * IN, h: 0.85 * IN };
  }
}

export function displaySize(el: El) {
  const b = baseSize(el);
  return { w: b.w * el.scale, h: b.h * el.scale };
}

/** "4 × 6 in" — the object described as something you could hold. */
export function inchLabel(el: El): string {
  const { w, h } = displaySize(el);
  const f = (n: number) => {
    const v = n / IN;
    return (Math.round(v * 2) / 2).toString().replace(/\.0$/, '');
  };
  return `${f(w)} × ${f(h)} in`;
}

/** Axis-aligned bounds of a rotated object, in board px. */
export function bounds(el: El) {
  const { w, h } = displaySize(el);
  const r = (el.rot * Math.PI) / 180;
  const c = Math.abs(Math.cos(r));
  const s = Math.abs(Math.sin(r));
  const bw = w * c + h * s;
  const bh = w * s + h * c;
  return { left: el.x - bw / 2, top: el.y - bh / 2, right: el.x + bw / 2, bottom: el.y + bh / 2, w: bw, h: bh };
}

/**
 * How much of the board's surface is covered — an estimate that ignores
 * overlap, which is fine: it is meant as a feeling, not a number.
 */
export function fullness(els: El[]): number {
  const area = els
    .filter((e) => e.type !== 'tape')
    .reduce((sum, e) => {
      const { w, h } = displaySize(e);
      return sum + w * h;
    }, 0);
  return Math.min(1, area / (BOARD_W * BOARD_H) / 0.72);
}

export function fullnessWords(f: number, count: number): string {
  if (count === 0) return 'Empty board';
  if (f < 0.3) return 'Plenty of room';
  if (f < 0.6) return 'Taking shape';
  if (f < 0.85) return 'Nicely full';
  return 'Almost no room left';
}

export const normRot = (r: number) => ((((r + 180) % 360) + 360) % 360) - 180;
export const uid = () => Math.random().toString(36).slice(2, 10);
export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export const jitter = (n: number) => (Math.random() * 2 - 1) * n;
