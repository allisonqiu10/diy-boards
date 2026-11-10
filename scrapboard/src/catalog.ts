import type { Surface, TapePattern } from './types';

const S = '/assets/stickers/';
export const P = '/assets/photos/';

export interface StickerDef {
  src: string;
  label: string;
  aspect: number;
  bw: number;
}

const stamp = (file: string, label: string): StickerDef => ({ src: `${S}stamp-${file}.png`, label, aspect: 314 / 360, bw: 118 });

export const STICKER_GROUPS: { name: string; note: string; items: StickerDef[] }[] = [
  {
    name: 'Stamps',
    note: 'From places you went',
    items: [
      stamp('es-sagrada', 'Sagrada Família'),
      stamp('es-guell', 'Park Güell'),
      stamp('es-batllo', 'Casa Batlló'),
      stamp('es-born', 'El Born'),
      stamp('es-passeig', 'Passeig de Gràcia'),
      stamp('nyc-liberty', 'Statue of Liberty'),
      stamp('nyc-washington-sq', 'Washington Square'),
      stamp('jp-fuji', 'Mt. Fuji'),
      stamp('jp-inari', 'Fushimi Inari'),
      stamp('jp-kinkakuji', 'Kinkaku-ji'),
      stamp('jp-shibuya', 'Shibuya'),
      stamp('jp-tokyo-tower', 'Tokyo Tower'),
      stamp('tw-jiufen', 'Jiufen'),
      stamp('tw-taipei101', 'Taipei 101'),
      stamp('tw-nightmarket', 'Night market'),
      stamp('tw-sunmoon', 'Sun Moon Lake'),
      stamp('tw-taroko', 'Taroko'),
      stamp('tw-memorial-hall', 'Memorial Hall'),
    ],
  },
  {
    name: 'Little things',
    note: 'What you ate, what you saw',
    items: [
      { src: `${S}food-croissant.png`, label: 'Croissant', aspect: 360 / 237, bw: 100 },
      { src: `${S}food-matcha.png`, label: 'Iced matcha', aspect: 224 / 360, bw: 52 },
      { src: `${S}food-pasta.png`, label: 'Pasta', aspect: 360 / 251, bw: 104 },
      { src: `${S}food-pudding.png`, label: 'Flan', aspect: 360 / 335, bw: 80 },
      { src: `${S}food-salad.png`, label: 'Salad', aspect: 360 / 236, bw: 100 },
    ],
  },
  {
    name: 'Shiny',
    note: 'For the best days',
    items: [
      { src: `${S}star-gold.png`, label: 'Foil star', aspect: 346 / 360, bw: 62 },
      { src: `${S}star-glitter.png`, label: 'Glitter star', aspect: 1, bw: 62 },
      { src: `${S}star-puffy.png`, label: 'Puffy star', aspect: 1, bw: 62 },
    ],
  },
];

export const TAPES: { pattern: TapePattern; label: string }[] = [
  { pattern: 'peach', label: 'Peach dot' },
  { pattern: 'sky', label: 'Sky stripe' },
  { pattern: 'butter', label: 'Butter' },
  { pattern: 'lime', label: 'Lime grid' },
  { pattern: 'kraft', label: 'Paper tape' },
];

export const PIN_COLORS = ['#E06A55', '#E8B44C', '#7FA3CF', '#6F7553', '#F2F0EA'];
export const STICKY_TINTS = ['#FCE7A2', '#F7CDB4', '#D7E4F4', '#E7EDB8'];

export const SURFACES: { id: Surface; label: string; note: string }[] = [
  { id: 'cork', label: 'Cork', note: 'Like the original' },
  { id: 'linen', label: 'Linen', note: 'Soft, quiet' },
  { id: 'kraft', label: 'Kraft', note: 'Brown paper' },
  { id: 'felt', label: 'Felt', note: 'Sage wool' },
  { id: 'paper', label: 'Cream', note: 'Scrapbook page' },
];
