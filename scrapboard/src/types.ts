export type Attach = 'pin' | 'tape' | 'corners' | 'none';
export type PhotoFormat = 'print' | 'polaroid' | 'postcard';
export type NotePaper = 'index' | 'sticky' | 'torn' | 'ticket';
export type NoteFont = 'pen' | 'type' | 'print';
export type TapePattern = 'peach' | 'sky' | 'butter' | 'lime' | 'kraft';
export type Surface = 'cork' | 'linen' | 'kraft' | 'felt' | 'paper';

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
  src: string;
  /** width / height of the source image */
  aspect: number;
  /** handwritten on the polaroid frame */
  caption?: string;
}

export interface StripEl extends Base, Attachable {
  type: 'strip';
  srcs: string[];
  caption?: string;
}

export interface StickerEl extends Base {
  type: 'sticker';
  src: string;
  aspect: number;
  /** base width in board px */
  bw: number;
  label: string;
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

export interface BoxPhoto {
  id: string;
  src: string;
  aspect: number;
  name: string;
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
