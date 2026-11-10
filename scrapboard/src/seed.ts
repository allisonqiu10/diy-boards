import type { Attach, Board, BoxPhoto, El, NoteEl, PhotoEl, StickerEl, StripEl, TapeEl } from './types';
import { P, PIN_COLORS, STICKER_GROUPS } from './catalog';

const ASPECT: Record<string, number> = {
  'friend-sf-1': 0.75, 'friend-sf-2': 0.667, 'friend-sf-3': 0.56, 'friend-sf-4': 0.56, 'friend-sf-5': 0.75,
  barcelona: 0.75, valencia: 1.508, 'nyc-hd': 0.75,
};
const aspect = (n: string) => ASPECT[n] ?? 0.747;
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
function sticker(label: string, x: number, y: number, scale: number, rot: number): StickerEl {
  const def = STICKER_GROUPS.flatMap((g) => g.items).find((s) => s.label === label)!;
  return { id: id(), type: 'sticker', src: def.src, aspect: def.aspect, bw: def.bw, label, x, y, scale, rot };
}
function note(paper: NoteEl['paper'], font: NoteEl['font'], text: string, x: number, y: number, scale: number, rot: number, attach: Attach, tint?: string): NoteEl {
  return { id: id(), type: 'note', paper, font, text, x, y, scale, rot, attach, pinColor: pin(n + 2), tint };
}
const tape = (pattern: TapeEl['pattern'], x: number, y: number, rot: number, scale = 1): TapeEl => ({ id: id(), type: 'tape', pattern, x, y, rot, scale });
const box = (names: string[]): BoxPhoto[] => names.map((nm) => ({ id: id(), src: src(nm), aspect: aspect(nm), name: nm }));

export function sampleBoards(): Board[] {
  const now = Date.now();
  const summer: El[] = [
    photo('friend-sf-1', 'polaroid', 250, 290, 1.5, -4, 'tape', { caption: 'first morning ☀', back: 'Woke up at 6 to beat the crowds. Did not beat the crowds. Worth it.' }),
    photo('friend-sf-3', 'print', 505, 320, 1.25, 3, 'pin', { back: 'The ceiling looked like a forest. I lay down on the bench to look up.' }),
    strip(['friend-sf-2', 'friend-sf-4', 'friend-sf-5'], 705, 355, 1.35, -2, { caption: 'la sagrada', back: 'Three photos, one hour of light through the glass.' }),
    photo('barcelona', 'print', 935, 310, 1.3, 2, 'pin', { back: 'El Born — getting lost on purpose.' }),
    photo('valencia', 'postcard', 1195, 290, 1.25, -3, 'corners', { back: 'Day trip to Valencia. Orange trees on every street. Wish you were here (future me).' }),
    sticker('Sagrada Família', 360, 470, 1.0, 8),
    sticker('Park Güell', 1060, 510, 0.95, -6),
    sticker('Casa Batlló', 1320, 475, 0.95, 5),
    sticker('Foil star', 820, 140, 0.95, 14),
    note('index', 'pen', 'Barcelona, July 2025\nthe summer I said yes\nto everything', 300, 740, 1.4, -2, 'pin'),
    sticker('Croissant', 590, 640, 1.45, -10),
    note('ticket', 'type', 'SAGRADA FAMÍLIA\nADMIT ONE\n08 JUL · 17:30', 860, 735, 1.4, 4, 'none'),
    note('sticky', 'pen', 'gelato count:\n11 (so far)', 1120, 760, 1.15, -4, 'none', '#D7E4F4'),
    sticker('Flan', 1310, 700, 1.15, 6),
    sticker('Glitter star', 1360, 860, 0.8, -10),
    tape('peach', 560, 860, -14, 1.1),
  ];

  const spring: El[] = [
    photo('tw-jiufen', 'polaroid', 235, 290, 1.45, -5, 'tape', { caption: 'jiufen at dusk', back: 'It rained the whole way up and stopped right as the lanterns came on.' }),
    photo('tw-nightmarket', 'print', 470, 325, 1.25, 4, 'pin', { back: 'Ate nine things. Regret nothing.' }),
    photo('tw-taipei101', 'polaroid', 700, 280, 1.35, -2, 'tape', { caption: '101!!' }),
    strip(['jp-fuji', 'jp-inari', 'jp-shibuya'], 905, 380, 1.35, 3, { caption: 'tokyo, 3 days' }),
    photo('jp-tokyotower', 'print', 1120, 320, 1.25, -3, 'pin', { back: 'Last night in Tokyo.' }),
    photo('jp-kinkakuji', 'postcard', 1325, 395, 1.15, 4, 'corners', { back: 'The quietest place of the whole trip. Bought this card at the gate so I would remember the colour of the water.' }),
    sticker('Jiufen', 350, 475, 0.95, 9),
    sticker('Mt. Fuji', 1050, 600, 0.95, -7),
    sticker('Tokyo Tower', 1240, 600, 0.9, 6),
    note('torn', 'pen', 'remember:\n– rain in Jiufen\n– oyster omelette\n– the quiet at\n   Kinkaku-ji', 255, 720, 1.2, -3, 'pin'),
    sticker('Iced matcha', 505, 700, 1.35, -6),
    photo('tw-sunmoon', 'polaroid', 720, 705, 1.3, 5, 'pin', { caption: 'sun moon lake', back: 'Rented bikes. Got rained on. Again.' }),
    note('ticket', 'type', 'EVA AIR TPE → HND\nSEAT 32A\n14 MAR 2025', 1010, 770, 1.3, -3, 'none'),
    note('sticky', 'pen', 'go back\nin autumn', 1270, 790, 1.1, 5, 'none', '#F7CDB4'),
    sticker('Glitter star', 470, 135, 0.9, -12),
    tape('sky', 560, 560, 8, 1.1),
  ];

  const nyc: El[] = [
    photo('nyc-hd', 'print', 560, 400, 1.35, -3, 'pin', { back: 'Walked 22,000 steps. Feet still hurt.' }),
    photo('us-liberty', 'polaroid', 860, 390, 1.4, 4, 'tape', { caption: 'ferry, 9am' }),
    sticker('Statue of Liberty', 1020, 550, 1.0, 8),
    sticker('Washington Square', 410, 600, 0.95, -6),
    note('index', 'type', 'MoMA → the Village →\npizza at 1am', 730, 700, 1.25, 2, 'pin'),
    sticker('Pasta', 950, 760, 1.2, -8),
  ];

  return [
    { id: 'sample-summer', title: 'Summer Memories', date: 'Barcelona · July 2025', surface: 'cork', elements: summer,
      box: box(['friend-sf-1', 'friend-sf-2', 'friend-sf-3', 'friend-sf-4', 'friend-sf-5', 'barcelona', 'valencia']), createdAt: now - 9e8, updatedAt: now - 2e5 },
    { id: 'sample-spring', title: 'Spring Break', date: 'Taipei → Tokyo · March 2025', surface: 'linen', elements: spring,
      box: box(['tw-jiufen', 'tw-nightmarket', 'tw-taipei101', 'tw-sunmoon', 'tw-taroko', 'tw-cks', 'jp-fuji', 'jp-inari', 'jp-shibuya', 'jp-tokyotower', 'jp-kinkakuji']), createdAt: now - 2e9, updatedAt: now - 4e5 },
    { id: 'sample-nyc', title: 'Weekend in New York', date: 'October 2025', surface: 'kraft', elements: nyc,
      box: box(['nyc-hd', 'us-liberty']), createdAt: now - 3e8, updatedAt: now - 6e5 },
  ];
}
