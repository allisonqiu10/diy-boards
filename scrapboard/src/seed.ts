import type { Attach, Board, BoxPhoto, El, NoteEl, PhotoEl, StripEl } from './types';
import { P, PIN_COLORS } from './catalog';

const ASPECT: Record<string, number> = {
  'mems-1': 1.333, 'mems-2': 1.333, 'mems-3': 1.775, 'mems-4': 1.775, 'mems-5': 0.75, 'mems-6': 0.75, 'mems-7': 0.75,
  night: 0.667, fall: 1.333, statue: 1.775, 'white-dress': 0.563, formal: 0.563, garden: 1.775,
  'h4i-1': 1.499, 'h4i-2': 1.182, 'pem-1': 0.667, 'pem-2': 1.776, 'pem-3': 1.776, 'pem-4': 1.776, portrait: 0.563,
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

  const club: El[] = [
    photo('h4i-1', 'postcard', 270, 300, 1.25, -3, 'corners', { back: 'First general meeting. We actually shipped something this year.' }),
    photo('h4i-2', 'polaroid', 570, 295, 1.4, 3, 'star', { caption: 'h4i fam' }),
    photo('pem-1', 'print', 830, 340, 1.25, -2, 'clip', { back: 'Rush week.' }),
    photo('pem-2', 'print', 1160, 290, 1.2, 3, 'heart', { back: 'Retreat!!' }),
    note('index', 'pen', "things I'll miss:\nlate-night work sessions\nthe group chat", 300, 715, 1.3, -2, 'pin'),
    note('ticket', 'type', 'GENERAL MEETING\nTHURS · 7PM\nBRING A FRIEND', 640, 760, 1.25, 3, 'none'),
    note('sticky', 'pen', 'e-board\n2026!!', 890, 745, 1.1, -4, 'gem', '#DCDFF7'),
    photo('pem-3', 'camera', 1190, 680, 1.1, 3, 'none', { back: 'Everyone, for once.' }),
  ];

  const summer: El[] = [
    photo('mems-3', 'polaroid', 540, 400, 1.4, -3, 'clip-red', { caption: 'i love ny' }),
    photo('mems-6', 'print', 860, 410, 1.3, 4, 'pin', { back: 'Had to get the sign photo.' }),
    note('index', 'type', 'to do this summer:\nsay yes more', 720, 720, 1.25, 2, 'pin'),
    { id: id(), type: 'strip', srcs: ['', '', ''], x: 1110, y: 640, scale: 1.25, rot: 4, attach: 'pin', pinColor: pin(3) },
  ];

  return [
    { id: 'sample-senior', title: 'Senior Year', date: 'Class of 2026', surface: 'sky', elements: senior,
      box: box(['mems-2', 'mems-5', 'formal', 'white-dress', 'garden', 'fall', 'night', 'mems-1', 'mems-7', 'portrait']), createdAt: now - 9e8, updatedAt: now - 2e5 },
    { id: 'sample-club', title: 'Club Mems', date: 'Junior & senior year', surface: 'paper', elements: club,
      box: box(['h4i-1', 'h4i-2', 'pem-1', 'pem-2', 'pem-3', 'pem-4']), createdAt: now - 2e9, updatedAt: now - 4e5 },
    { id: 'sample-summer', title: "Summer '25", date: 'Summer 2025', surface: 'sky', elements: summer,
      box: box(['mems-3', 'mems-6', 'mems-4', 'statue']), createdAt: now - 3e8, updatedAt: now - 6e5 },
  ];
}
