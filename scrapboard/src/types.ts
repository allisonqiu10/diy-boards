/** How something is held on the board. The shiny ones double as decoration. */
export type Attach = 'pin' | 'heart' | 'star' | 'gem' | 'rhinestone' | 'bead' | 'clip' | 'clip-red' | 'tape' | 'corners' | 'none';
export type PhotoFormat = 'print' | 'polaroid' | 'postcard' | 'camera';
export type NotePaper = 'index' | 'sticky' | 'torn' | 'ticket';
export type NoteFont = 'pen' | 'type' | 'print';
export type TapePattern = 'peach' | 'sky' | 'butter' | 'lime' | 'kraft';
export type Surface = 'sky' | 'cork' | 'linen' | 'kraft' | 'felt' | 'paper';

interface Base {
  id: string;
  /** centre of the object, in board pixels */
  x: number;
  y: number;
  /** degrees */
  rot: number;
  /** 1 = real-world size */
  scale: number;
}

interface Attachable {
  attach: Attach;
  pinColor: string;
  /** what is written on the back of the object */
  back?: string;
}

export interface PhotoEl extends Base, Attachable {
  type: 'photo';
  format: PhotoFormat;
  /** empty string = an empty frame waiting for a photo */
  src: string;
  /** width / height of the source image */
  aspect: number;
  /** handwritten on the polaroid frame */
  caption?: string;
  /** what the photo shows, for screen readers */
  alt?: string;
}

export interface StripEl extends Base, Attachable {
  type: 'strip';
  /** empty strings are empty slots */
  srcs: string[];
  caption?: string;
  alt?: string;
}

export interface StickerEl extends Base {
  type: 'sticker';
  src: string;
  aspect: number;
  /** base width in board px */
  bw: number;
  label: string;
  alt?: string;
}

export interface NoteEl extends Base, Attachable {
  type: 'note';
  paper: NotePaper;
  font: NoteFont;
  text: string;
  tint?: string;
}

export interface TapeEl extends Base {
  type: 'tape';
  pattern: TapePattern;
}

export type El = PhotoEl | StripEl | StickerEl | NoteEl | TapeEl;

/** A sticker the user cut out of one of their own photos. */
export interface UserSticker {
  id: string;
  src: string;
  aspect: number;
  createdAt: number;
}

export interface BoxPhoto {
  id: string;
  src: string;
  aspect: number;
  name: string;
  alt?: string;
}

export interface Board {
  id: string;
  title: string;
  date: string;
  surface: Surface;
  elements: El[];
  /** the memory box: every photo brought to this board, pinned or not */
  box: BoxPhoto[];
  createdAt: number;
  updatedAt: number;
}
