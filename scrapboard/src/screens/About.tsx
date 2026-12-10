import type { El, Surface } from '../types';
import { P, PIN_COLORS } from '../catalog';
import { ElementView } from '../components/ElementView';
import { SiteNav } from '../components/SiteNav';
import { SURFACE_BASE, texture } from '../textures';
import { useScreen } from '../hooks';
import { href } from '../App';

const pic = (id: string, name: string, aspect: number, x: number, rot: number, scale: number, extra: object): El =>
  ({ id, type: 'photo', format: 'print', src: `${P}${name}.jpg`, aspect, x, y: 0, rot, scale, attach: 'none', pinColor: PIN_COLORS[0], ...extra }) as El;

const STEPS: { title: string; body: string; surface: Surface; show: El[]; flip?: boolean }[] = [
  {
    title: 'Gather your photos',
    body: 'Start a board, then add photos to its memory box. They wait there until you decide what to do with them.',
    surface: 'linen',
    show: [pic('a1', 'mems-7', 0.75, -78, -9, 0.82, {}), pic('a2', 'portrait', 0.563, 76, 8, 0.82, {}), pic('a3', 'fall', 1.333, 0, -1, 0.9, {})],
  },
  {
    title: 'Pin up the ones that matter',
    body: 'A board is 36 by 24 inches, like one you’d hang at home. You can’t fit everything, so you get to choose.',
    surface: 'cork',
    show: [pic('b1', 'mems-2', 1.333, -62, -5, 0.92, { format: 'polaroid', caption: 'game day!!', attach: 'heart' }), pic('b2', 'mems-5', 0.75, 70, 5, 0.9, { attach: 'star' })],
  },
  {
    title: 'Make it yours',
    body: 'Move, resize and turn anything. Add notes, ticket stubs and photo strips, or cut stickers out of your own photos.',
    surface: 'sky',
    show: [
      { id: 'c1', type: 'strip', srcs: ['formal', 'white-dress', 'garden'].map((n) => `${P}${n}.jpg`), x: -82, y: 6, rot: -5, scale: 0.62, caption: 'formal szn', attach: 'clip', pinColor: PIN_COLORS[1] },
      { id: 'c2', type: 'note', paper: 'ticket', font: 'type', text: 'HOMECOMING\nOCTOBER 18\nSEC 112 · ROW 8', x: 54, y: -32, rot: 4, scale: 0.86, attach: 'none', pinColor: PIN_COLORS[1] },
      { id: 'c3', type: 'note', paper: 'sticky', font: 'pen', text: 'last first day\nof school', x: 46, y: 52, rot: -4, scale: 0.62, attach: 'none', pinColor: PIN_COLORS[2], tint: '#B9D0EE' },
    ],
  },
  {
    title: 'Turn it over',
    body: 'Write on the back of a photo, the way you would with a real print. Look back later and flip it to read what you wrote.',
    surface: 'kraft',
    flip: true,
    show: [pic('d1', 'night', 0.667, 0, -4, 1.05, { format: 'polaroid', back: 'Best walk home of the whole year.' })],
  },
];

const KEYS: [string, string][] = [
  ['Tab', 'Move between the things on your board'],
  ['Arrow keys', 'Move the selected thing. Hold Shift to go further'],
  ['+ and −', 'Make it bigger or smaller'],
  [', and .', 'Turn it left or right'],
  ['Enter', 'Write on it'],
  ['Delete', 'Take it down'],
  ['Ctrl or ⌘ + Z', 'Undo'],
];

export function About() {
  useScreen('How it works');
  return (
    <>
      <SiteNav here="about" />
      <main className="about">
        <h1 className="about-title" tabIndex={-1}>how it works</h1>
        <p className="about-lead">
          Most photos end up in a camera roll and never get looked at again. A memory board is for the few you want to keep: you pick them, pin them up, and
          write down what you’d like to remember.
        </p>

        <ol className="steps">
          {STEPS.map((s) => (
            <li key={s.title}>
              <div className="step-pic" aria-hidden style={{ backgroundColor: SURFACE_BASE[s.surface], backgroundImage: `url(${texture(s.surface)})` }}>
                <div className="step-objs">
                  {s.show.map((el, i) => (
                    <ElementView key={el.id} el={el} z={i + 1} flipped={s.flip} lazy />
                  ))}
                </div>
              </div>
              <h2>{s.title}</h2>
              <p>{s.body}</p>
            </li>
          ))}
        </ol>

        <div className="about-more">
          <section aria-labelledby="yours">
            <h2 id="yours">Your boards are yours</h2>
            <p>There are no accounts, feeds or likes. Boards are saved only in the browser you made them in, so nobody else can see them, and they’re there when you come back.</p>
            <p>Clearing your browser’s data deletes them. Use <strong>Save image</strong> to keep a copy of any board you’d be sad to lose.</p>
            <a className="btn btn-dark" href={href.shelf}>Go to my boards</a>
          </section>
          <section aria-labelledby="keys">
            <h2 id="keys">Prefer the keyboard?</h2>
            <p>Anything you can drag, you can also move with the keys.</p>
            <table className="keys">
              <thead className="sr-only">
                <tr><th scope="col">Key</th><th scope="col">What it does</th></tr>
              </thead>
              <tbody>
                {KEYS.map(([k, what]) => (
                  <tr key={k}><th scope="row">{k}</th><td>{what}</td></tr>
                ))}
              </tbody>
            </table>
          </section>
        </div>
      </main>
    </>
  );
}
