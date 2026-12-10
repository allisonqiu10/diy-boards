import type { Attach, PhotoFormat, Surface, TapePattern } from './types';

/** Resolved against Vite's base, so asset paths work wherever the site is served from. */
export const P = `${import.meta.env.BASE_URL}assets/photos/`;

export interface StickerDef {
  src: string;
  label: string;
  aspect: number;
  bw: number;
}

const PIN = `${import.meta.env.BASE_URL}assets/pins/`;

/** Ways to hang something up. The shiny ones are the old "Shiny" stickers. */
export const HANGERS: { id: Attach; label: string; img?: string }[] = [
  { id: 'pin', label: 'Push pin' },
  { id: 'heart', label: 'Chrome heart', img: `${PIN}chrome-heart.png` },
  { id: 'star', label: 'Chrome star', img: `${PIN}chrome-star.png` },
  { id: 'gem', label: 'Crystal star', img: `${PIN}gem-star.png` },
  { id: 'rhinestone', label: 'Rhinestone', img: `${PIN}gem-round.png` },
  { id: 'bead', label: 'Chrome bead', img: `${PIN}chrome-ball.png` },
  { id: 'clip', label: 'Silver clip', img: `${PIN}clip-silver.png` },
  { id: 'clip-red', label: 'Red clip', img: `${PIN}clip-red.png` },
  { id: 'tape', label: 'Tape' },
  { id: 'corners', label: 'Photo corners' },
  { id: 'none', label: 'Nothing' },
];
export const hanger = (id: Attach) => HANGERS.find((h) => h.id === id) ?? HANGERS[0];

/** What a frame is held up with by default. */
export const DEFAULT_ATTACH: Record<PhotoFormat, Attach> = { print: 'pin', polaroid: 'tape', postcard: 'corners', camera: 'none' };

export const TAPES: { pattern: TapePattern; label: string }[] = [
  { pattern: 'peach', label: 'Peach dot' },
  { pattern: 'sky', label: 'Sky stripe' },
  { pattern: 'butter', label: 'Butter' },
  { pattern: 'lime', label: 'Lime grid' },
  { pattern: 'kraft', label: 'Paper tape' },
];

export const PIN_COLORS = ['#4470B0', '#E06A55', '#E8B44C', '#7FA3CF', '#F4F7FB'];
// Soft paper tints: sage, blush, butter, lavender
export const STICKY_TINTS = ['#DCE5E1', '#EDDCE0', '#EFE5CF', '#DFE0EE'];
export const TINT_NAMES: Record<string, string> = { '#DCE5E1': 'Sage', '#EDDCE0': 'Blush', '#EFE5CF': 'Butter', '#DFE0EE': 'Lavender' };

/** Older yellow/peach notes are shown in the nearest new colour. */
export const LEGACY_TINTS: Record<string, string> = {
  '#FCE7A2': '#EFE5CF', '#F7CDB4': '#EDDCE0', '#F7D5C4': '#EDDCE0', '#D7E4F4': '#DCE5E1', '#E6F0FB': '#DFE0EE',
  '#D3E2F6': '#DCE5E1', '#B9D0EE': '#DCE5E1', '#DCDFF7': '#DFE0EE', '#EEF4FC': '#EDDCE0',
};

export const SURFACES: { id: Surface; label: string; note: string }[] = [
  { id: 'sky', label: 'Mist', note: 'Soft blue-grey linen' },
  { id: 'cork', label: 'Cork', note: 'Like the original' },
  { id: 'linen', label: 'Linen', note: 'Warm, quiet' },
  { id: 'kraft', label: 'Kraft', note: 'Brown paper' },
  { id: 'felt', label: 'Felt', note: 'Sage wool' },
  { id: 'paper', label: 'White', note: 'Clean paper' },
];
