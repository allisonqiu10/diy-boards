/*
 * Turn a photo into stickers, entirely in the browser.
 *
 * 1. Find the subject: an on-device segmentation model (@imgly/background-removal)
 *    removes the background. If it can't load (offline, old browser), we fall back
 *    to flood-filling the background from the photo's edges, which works well for
 *    things photographed on a plain surface.
 * 2. Find the separate items: connected regions of the cut-out become separate
 *    stickers, so a photo of three keychains gives you three stickers.
 * 3. Make it look like a sticker: a white die-cut border around each shape.
 *
 * The photo never leaves the device.
 */

export interface CutSticker {
  src: string;
  aspect: number;
}

export type StickerStatus = { stage: 'loading'; progress: number } | { stage: 'cutting' } | { stage: 'finding' };

const MAX_SIDE = 1024;
const MAX_ITEMS = 6;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => res(img);
    img.onerror = () => rej(new Error('Could not read that image'));
    img.src = src;
  });
}

function toCanvas(img: CanvasImageSource, w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  c.getContext('2d')!.drawImage(img, 0, 0, w, h);
  return c;
}

/** Downscale the upload so the model runs quickly. */
async function prepare(file: File) {
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImage(url);
    const k = Math.min(1, MAX_SIDE / Math.max(img.width, img.height));
    return toCanvas(img, Math.round(img.width * k), Math.round(img.height * k));
  } finally {
    URL.revokeObjectURL(url);
  }
}

const canvasBlob = (c: HTMLCanvasElement) => new Promise<Blob>((r) => c.toBlob((b) => r(b!), 'image/png'));

async function removeWithModel(src: HTMLCanvasElement, onStatus: (s: StickerStatus) => void): Promise<HTMLCanvasElement> {
  const { removeBackground } = await import('@imgly/background-removal');
  const files = new Map<string, number>();
  const out = await removeBackground(await canvasBlob(src), {
    model: 'isnet_quint8',
    output: { format: 'image/png' },
    progress: (key: string, current: number, total: number) => {
      if (!key.startsWith('fetch')) return onStatus({ stage: 'cutting' });
      files.set(key, total ? current / total : 0);
      const all = [...files.values()];
      onStatus({ stage: 'loading', progress: all.reduce((a, b) => a + b, 0) / all.length });
    },
  });
  const url = URL.createObjectURL(out);
  try {
    const img = await loadImage(url);
    return toCanvas(img, src.width, src.height);
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Fallback: clear everything connected to the edges that looks like the edge colour. */
function removeByFloodFill(src: HTMLCanvasElement): HTMLCanvasElement {
  const c = toCanvas(src, src.width, src.height);
  const g = c.getContext('2d')!;
  const d = g.getImageData(0, 0, c.width, c.height);
  const { width: w, height: h, data } = d;
  // background colour = median of the border pixels
  const border: number[][] = [];
  for (let x = 0; x < w; x += 4) border.push([x, 0], [x, h - 1]);
  for (let y = 0; y < h; y += 4) border.push([0, y], [w - 1, y]);
  const ch = (i: number) => border.map(([x, y]) => data[(y * w + x) * 4 + i]).sort((a, b) => a - b)[border.length >> 1];
  const bg = [ch(0), ch(1), ch(2)];
  const tol = 46;
  const near = (p: number) => Math.abs(data[p] - bg[0]) + Math.abs(data[p + 1] - bg[1]) + Math.abs(data[p + 2] - bg[2]) < tol * 1.6;
  const seen = new Uint8Array(w * h);
  const stack: number[] = [];
  for (const [x, y] of border) stack.push(y * w + x);
  while (stack.length) {
    const i = stack.pop()!;
    if (seen[i]) continue;
    seen[i] = 1;
    if (!near(i * 4)) continue;
    data[i * 4 + 3] = 0;
    const x = i % w;
    if (x > 0) stack.push(i - 1);
    if (x < w - 1) stack.push(i + 1);
    if (i >= w) stack.push(i - w);
    if (i < w * (h - 1)) stack.push(i + w);
  }
  g.putImageData(d, 0, 0);
  return c;
}

/** Label separate items on a coarse grid (dilated slightly so small gaps don't split an item). */
function findItems(cut: HTMLCanvasElement) {
  const G = 220;
  const k = G / Math.max(cut.width, cut.height);
  const gw = Math.max(1, Math.round(cut.width * k));
  const gh = Math.max(1, Math.round(cut.height * k));
  const small = toCanvas(cut, gw, gh).getContext('2d')!.getImageData(0, 0, gw, gh).data;
  const solid = new Uint8Array(gw * gh);
  for (let i = 0; i < gw * gh; i++) solid[i] = small[i * 4 + 3] > 90 ? 1 : 0;
  // dilate by 1 cell: joins hairline gaps inside an item without merging neighbours
  const grown = new Uint8Array(gw * gh);
  for (let y = 0; y < gh; y++)
    for (let x = 0; x < gw; x++) {
      if (!solid[y * gw + x]) continue;
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx, ny = y + dy;
          if (nx >= 0 && ny >= 0 && nx < gw && ny < gh) grown[ny * gw + nx] = 1;
        }
    }
  const label = new Int32Array(gw * gh).fill(-1);
  const items: { id: number; area: number; x0: number; y0: number; x1: number; y1: number }[] = [];
  for (let s = 0; s < gw * gh; s++) {
    if (!grown[s] || label[s] >= 0) continue;
    const it = { id: items.length, area: 0, x0: gw, y0: gh, x1: 0, y1: 0 };
    const stack = [s];
    label[s] = it.id;
    while (stack.length) {
      const i = stack.pop()!;
      const x = i % gw, y = (i / gw) | 0;
      if (solid[i]) it.area++;
      it.x0 = Math.min(it.x0, x); it.y0 = Math.min(it.y0, y); it.x1 = Math.max(it.x1, x); it.y1 = Math.max(it.y1, y);
      for (const n of [x > 0 ? i - 1 : -1, x < gw - 1 ? i + 1 : -1, i - gw, i + gw]) {
        if (n >= 0 && n < gw * gh && grown[n] && label[n] < 0) {
          label[n] = it.id;
          stack.push(n);
        }
      }
    }
    items.push(it);
  }
  const biggest = Math.max(0, ...items.map((i) => i.area));
  const keep = items
    .filter((i) => i.area >= Math.max(biggest * 0.12, gw * gh * 0.004))
    .sort((a, b) => b.area - a.area)
    .slice(0, MAX_ITEMS);
  return { keep, label, gw, gh, k };
}

/** Draw one item with a white die-cut border. */
function dieCut(cut: HTMLCanvasElement, itemId: number, label: Int32Array, gw: number, gh: number, box: { x0: number; y0: number; x1: number; y1: number }, k: number): CutSticker {
  const pad = 1;
  const x0 = Math.max(0, Math.floor((box.x0 - pad) / k));
  const y0 = Math.max(0, Math.floor((box.y0 - pad) / k));
  const x1 = Math.min(cut.width, Math.ceil((box.x1 + 1 + pad) / k));
  const y1 = Math.min(cut.height, Math.ceil((box.y1 + 1 + pad) / k));
  const w = x1 - x0, h = y1 - y0;

  // keep only this item's pixels
  const piece = document.createElement('canvas');
  piece.width = w;
  piece.height = h;
  const pg = piece.getContext('2d')!;
  pg.drawImage(cut, x0, y0, w, h, 0, 0, w, h);
  const d = pg.getImageData(0, 0, w, h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const gx = Math.min(gw - 1, Math.floor((x + x0) * k));
      const gy = Math.min(gh - 1, Math.floor((y + y0) * k));
      if (label[gy * gw + gx] !== itemId) d.data[(y * w + x) * 4 + 3] = 0;
    }
  pg.putImageData(d, 0, 0);

  // white silhouette, grown in a circle, then the item on top
  const b = Math.max(6, Math.round(Math.max(w, h) * 0.035));
  const out = document.createElement('canvas');
  out.width = w + b * 2;
  out.height = h + b * 2;
  const og = out.getContext('2d')!;
  const white = document.createElement('canvas');
  white.width = w;
  white.height = h;
  const wg = white.getContext('2d')!;
  wg.drawImage(piece, 0, 0);
  wg.globalCompositeOperation = 'source-in';
  wg.fillStyle = '#fff';
  wg.fillRect(0, 0, w, h);
  for (let a = 0; a < 24; a++) {
    const t = (a / 24) * Math.PI * 2;
    og.drawImage(white, b + Math.cos(t) * b, b + Math.sin(t) * b);
  }
  og.drawImage(white, b, b);
  og.drawImage(piece, b, b);
  return { src: out.toDataURL('image/png'), aspect: out.width / out.height };
}

export async function cutStickers(file: File, onStatus: (s: StickerStatus) => void): Promise<{ stickers: CutSticker[]; usedModel: boolean }> {
  const src = await prepare(file);
  let cut: HTMLCanvasElement;
  let usedModel = true;
  try {
    onStatus({ stage: 'loading', progress: 0 });
    cut = await removeWithModel(src, onStatus);
  } catch (err) {
    console.warn('Background model unavailable, using edge fill instead', err);
    usedModel = false;
    cut = removeByFloodFill(src);
  }
  onStatus({ stage: 'finding' });
  const { keep, label, gw, gh, k } = findItems(cut);
  return { stickers: keep.map((it) => dieCut(cut, it.id, label, gw, gh, it, k)), usedModel };
}
