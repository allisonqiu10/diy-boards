import { createStore, del, get, set, values } from 'idb-keyval';
import type { Board, UserSticker } from './types';
import { sampleBoards } from './seed';

/*
 * Boards live in IndexedDB in this browser only. Uploaded photos are stored
 * inside the board as compressed data URLs, so a board is one self-contained
 * record — like a physical board, it exists in one place.
 */
const db = createStore('pinned-scrapboards', 'boards');
const SEEDED = 'pinned:seeded:v13';
const ONE_EXAMPLE = 'pinned:one-example';
export const EXAMPLE_ID = 'sample-senior';

async function ensureSeeded() {
  if (!localStorage.getItem(SEEDED)) return restoreSamples();
  // Earlier visitors got three samples; now there's one example. Take the other two down, but
  // only if they were never saved: a fresh sample's two dates are always exactly this far apart.
  if (!localStorage.getItem(ONE_EXAMPLE)) {
    for (const [id, gap] of [['sample-club', 2e9 - 4e5], ['sample-summer', 3e8 - 6e5]] as const) {
      const b = await get<Board>(id, db);
      if (b && b.updatedAt - b.createdAt === gap) await del(id, db);
    }
    localStorage.setItem(ONE_EXAMPLE, '1');
  }
  // One-off fix for boards seeded earlier: the "When" line held club names, not a time.
  const club = await get<Board>('sample-club', db);
  if (club?.date === 'Hack4Impact + PEM') await set(club.id, { ...club, date: 'Junior & senior year' }, db);
  // The sample ticket now shows a date line instead of repeating ADMIT ONE.
  const senior = await get<Board>('sample-senior', db);
  const OLD = 'HOMECOMING\nADMIT ONE\nSEC 112 · ROW 8';
  if (senior?.elements.some((e) => e.type === 'note' && e.text === OLD))
    await set(senior.id, { ...senior, elements: senior.elements.map((e) => (e.type === 'note' && e.text === OLD ? { ...e, text: 'HOMECOMING\nOCTOBER 18\nSEC 112 · ROW 8' } : e)) }, db);
}

export async function listBoards(): Promise<Board[]> {
  await ensureSeeded();
  const all = (await values(db)) as Board[];
  return all.sort((a, b) => b.updatedAt - a.updatedAt);
}

export const getBoard = async (id: string) => {
  await ensureSeeded();
  return get<Board>(id, db);
};
export const saveBoard = (b: Board) => set(b.id, b, db);

/* Your stickers: one collection shared by every board. */
const stickerDb = createStore('pinned-stickers', 'stickers');
export const listStickers = async () => ((await values(stickerDb)) as UserSticker[]).sort((a, b) => b.createdAt - a.createdAt);
export const saveSticker = (s: UserSticker) => set(s.id, s, stickerDb);
export const deleteSticker = (id: string) => del(id, stickerDb);
export const deleteBoard = (id: string) => del(id, db);

const RETIRED = ['sample-spring', 'sample-nyc'];

export async function restoreSamples() {
  for (const id of RETIRED) await del(id, db);
  for (const b of sampleBoards()) await set(b.id, b, db);
  localStorage.setItem(SEEDED, '1');
  localStorage.setItem(ONE_EXAMPLE, '1');
}

/** Downscale an uploaded photo so a board stays small enough to keep. */
export function readPhoto(file: File): Promise<{ src: string; aspect: number }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const max = 1400;
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * k);
      c.height = Math.round(img.height * k);
      const g = c.getContext('2d')!;
      g.fillStyle = '#fff'; // JPEG has no transparency; without this, see-through areas turn black
      g.fillRect(0, 0, c.width, c.height);
      g.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve({ src: c.toDataURL('image/jpeg', 0.85), aspect: img.width / img.height });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(`Couldn't read ${file.name}`));
    };
    img.src = url;
  });
}
