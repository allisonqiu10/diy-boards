import { BOARD_H, BOARD_W, FRAME } from './geometry';

/** Render the framed board (at native size, without UI) and download it. */
export async function exportBoard(frame: HTMLElement, title: string) {
  const { toPng } = await import('html-to-image'); // only needed when someone saves an image
  const w = BOARD_W + FRAME * 2;
  const h = BOARD_H + FRAME * 2;
  const url = await toPng(frame, {
    width: w,
    height: h,
    pixelRatio: 2,
    cacheBust: false,
    style: { transform: 'none', margin: '0', left: '0', top: '0', position: 'relative' },
    // The renderer ignores backface-visibility, so leave out the backs of
    // objects that aren't turned over, plus any editing UI.
    filter: (n) =>
      !(n instanceof HTMLElement) ||
      !(n.classList.contains('no-export') || (n.classList.contains('back') && !n.parentElement?.classList.contains('is-flipped'))),
  });
  const a = document.createElement('a');
  a.href = url;
  a.download = `${title.trim().replace(/[^\w\- ]+/g, '').replace(/\s+/g, '-').toLowerCase() || 'scrapboard'}.png`;
  a.click();
}
