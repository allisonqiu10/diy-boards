import type { Attach, Board, BoxPhoto, El, NoteEl, PhotoEl, StripEl } from './types';
import { P, PIN_COLORS } from './catalog';

const ASPECT: Record<string, number> = {
  'mems-1': 1.333, 'mems-2': 1.333, 'mems-5': 0.75, 'mems-7': 0.75, night: 0.667, fall: 1.333,
  'white-dress': 0.563, formal: 0.563, garden: 1.775, portrait: 0.563,
};
const aspect = (n: string) => ASPECT[n] ?? 1;
const src = (n: string) => `${P}${n}.jpg`;

let n = 0;
const id = () => `s${++n}`;
const pin = (i: number) => PIN_COLORS[i % PIN_COLORS.length];

function photo(name: string, format: PhotoEl['format'], x: number, y: number, scale: number, rot: number, attach: Attach, extra: Partial<PhotoEl> = {}): PhotoEl {
  return { id: id(), type: 'photo', format, src: src(name), aspect: aspect(name), x, y, scale, rot, attach, pinColor: pin(n), ...extra };
}
function strip(names: string[], x: number, y: number, scale: number, rot: number, extra: Partial<StripEl> = {}): StripEl {
  return { id: id(), type: 'strip', srcs: names.map(src), x, y, scale, rot, attach: 'pin', pinColor: pin(n), ...extra };
}
function note(paper: NoteEl['paper'], font: NoteEl['font'], text: string, x: number, y: number, scale: number, rot: number, attach: Attach, tint?: string): NoteEl {
  return { id: id(), type: 'note', paper, font, text, x, y, scale, rot, attach, pinColor: pin(n + 2), tint };
}
const box = (names: string[]): BoxPhoto[] => names.map((nm) => ({ id: id(), src: src(nm), aspect: aspect(nm), name: nm }));

/** The one board every new visitor starts with. */
export function sampleBoards(): Board[] {
  const now = Date.now();
  const senior: El[] = [
    photo('mems-2', 'polaroid', 240, 290, 1.45, -5, 'heart', { caption: 'game day!!', back: 'Lost our voices by halftime.' }),
    photo('mems-5', 'print', 485, 330, 1.25, 3, 'star', { back: 'The birthday where everyone showed up.' }),
    strip(['formal', 'white-dress', 'garden'], 700, 370, 1.35, -2, { caption: 'formal szn', attach: 'clip', back: 'Took forty photos to get these three.' }),
    photo('fall', 'print', 950, 300, 1.2, 2, 'pin', { back: 'First cold day of the semester.' }),
    photo('night', 'polaroid', 1205, 310, 1.35, 4, 'gem', { caption: '3am' }),
    note('torn', 'pen', 'senior year list:\n- game day\n- one last formal\n- finish capstone\n- don\'t cry at grad', 255, 720, 1.2, -3, 'rhinestone'),
    photo('mems-1', 'camera', 600, 700, 1.15, -4, 'none', { back: 'The girls.' }),
    note('ticket', 'type', 'HOMECOMING\nOCTOBER 18\nSEC 112 · ROW 8', 950, 745, 1.3, 3, 'none'),
    note('sticky', 'pen', 'last first day\nof school', 1225, 760, 1.1, -5, 'bead', '#B9D0EE'),
  ];

  return [
    { id: 'sample-senior', title: 'Senior Year', date: 'Class of 2026', surface: 'sky', elements: senior,
      box: box(['mems-2', 'mems-5', 'formal', 'white-dress', 'garden', 'fall', 'night', 'mems-1', 'mems-7', 'portrait']), createdAt: now - 9e8, updatedAt: now - 2e5 },
  ];
}
