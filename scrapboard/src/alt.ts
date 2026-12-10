import type { El } from './types';

/** Descriptions of the sample photos, by file name. */
const SAMPLE_ALT: Record<string, string> = {
  fall: 'Four friends standing close together on a leafy lawn in golden fall light',
  formal: 'Three friends in floor-length satin dresses, hands joined, at a vineyard',
  garden: 'Three friends in satin dresses leaning together in front of a vine-covered trellis',
  'h4i-1': 'Seven club members smiling in two rows by a tall office window',
  'h4i-2': 'Nine friends squeezed together for a group photo in a living room',
  'mems-1': 'Two friends in white tops with their arms around each other in a dim, lamp-lit room',
  'mems-2': 'Three friends in the stands at a packed Illinois football game, scoreboard behind them',
  'mems-3': 'Two friends posing on either side of a big “I ♥ NY” sign painted on a wall',
  'mems-4': 'Four friends on a subway platform under a glowing vaulted ceiling',
  'mems-5': 'Two friends in front of purple “Happy Birthday” balloons',
  'mems-6': 'Three friends pretending to hold up a giant IBM sign on a blue wall',
  'mems-7': 'Two friends on a brick sidewalk in front of a row of old townhouses',
  night: 'One friend giving another a piggyback ride at night under neon star lights',
  'pem-1': 'Six friends dressed up under string lights and gold “Congrats” balloons',
  'pem-2': 'A big group in colorful formal dresses in front of an ivy-covered wall',
  'pem-3': 'Six friends on a patio at night with lit apartment windows behind them',
  'pem-4': 'A crowd of club members under the Curtis Orchard pumpkin patch sign',
  portrait: 'A woman in a dark jacket and skirt leaning by a brick wall',
  statue: 'A group of friends gathered around a bronze bear statue',
  'white-dress': 'Two friends in long skirts standing by a wrought-iron gate with climbing flowers',
};

/** What a photo shows: the user's own words first, then the built-in text for the samples. */
export function altFor(src: string, alt?: string): string {
  if (alt?.trim()) return alt.trim();
  const name = src.startsWith('data:') ? '' : src.match(/([\w-]+)\.jpg$/)?.[1];
  return (name && SAMPLE_ALT[name]) || '';
}

const join = (parts: (string | false | undefined)[]) => parts.filter(Boolean).join('. ');

/** Everything a sighted person would notice about an object, as one sentence or two. */
export function describe(el: El): string {
  switch (el.type) {
    case 'photo': {
      const kind = { print: 'Photo print', polaroid: 'Polaroid', postcard: 'Postcard', camera: 'Photo on a camera screen' }[el.format];
      if (!el.src) return `Empty ${el.format === 'print' ? 'print' : el.format} frame`;
      return join([kind, altFor(el.src, el.alt) || 'No description yet', el.caption && `Caption: ${el.caption}`, el.back && 'Has writing on the back']);
    }
    case 'strip': {
      const shots = el.srcs.map((s) => s && altFor(s)).filter(Boolean);
      const empty = el.srcs.filter((s) => !s).length;
      return join([
        empty === el.srcs.length ? `Empty photo strip with ${empty} frames` : `Photo strip of ${el.srcs.length}`,
        el.alt?.trim() || shots.join('; '),
        empty > 0 && empty < el.srcs.length && `${empty} empty`,
        el.caption && `Caption: ${el.caption}`,
        el.back && 'Has writing on the back',
      ]);
    }
    case 'sticker':
      return el.alt?.trim() ? `Sticker: ${el.alt.trim()}` : 'Sticker';
    case 'note': {
      const kind = { index: 'Index card', sticky: 'Sticky note', torn: 'Notebook page', ticket: 'Ticket stub' }[el.paper];
      return el.text.trim() ? `${kind}: ${el.text.trim().replace(/\s*\n\s*/g, ', ')}` : `Blank ${kind.toLowerCase()}`;
    }
    case 'tape':
      return 'Washi tape';
  }
}
