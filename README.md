# diy memory boards

A place to make memory boards online, the way you would with a corkboard, printed photos and a box of pins.

**Try it:** <https://diy-boards.vercel.app/>

![The editor: a blue linen board with Polaroids, prints, a photo strip, a camera and notes pinned to it, beside the memory box of photos](docs/editor.jpg)

## Why it exists

Most photos end up in a camera roll and never get looked at again. Making a real board is different. You choose which memories matter, decide where each one goes, and end up with something you want to keep.

diy memory boards brings that to the screen. A board has edges, so space is limited and you have to choose. Your photos go into a **memory box** first, and only the ones you pick get pinned up. Photos look and behave like real prints: you can hang them with pins, tape or clips, write on them, and turn them over to read what's on the back.

It also does what a real board can't. You can resize anything, move it as often as you like, undo a change, and start a new board whenever you want.

## What you can do

- Pin up photos as prints, Polaroids, postcards or photo strips
- Cut your own stickers out of your photos
- Add notes, index cards and ticket stubs
- Write captions, and hidden messages on the backs of photos
- Choose a surface, from cork to linen to felt
- Look back at a finished board, or save it as an image

It works on phones, tablets and computers, with a mouse, touch or a keyboard.

## Your boards are yours

There are no accounts, feeds or likes. Boards are made for you, not an audience. They're saved only in the browser you made them in, so nobody else can see them. Clearing your browser's data deletes them, so save an image of any board you want to keep.

## Pages

| Page | What it's for |
|---|---|
| **My boards** | Start a board on any surface, and see the ones you've made |
| **How it works** | What the site is for, the four steps, privacy and keyboard keys |
| **Look back** | One finished board with no tools. Pick things up and turn them over |
| **Editor** | The memory box, the board and the tools for whatever you've selected |

## Run it yourself

You need [Node](https://nodejs.org) 18 or newer.

```bash
git clone https://github.com/allisonqiu10/diy-boards.git
cd diy-boards/scrapboard
npm install
npm run dev
```

Then open <http://localhost:5183>. `npm run build` checks the code and makes the finished site in `scrapboard/dist/`. The live site is hosted on Vercel and updates whenever `main` changes.

## How it's made

- **HTML:** every page has one main area and one main heading. Pop-ups, forms, tables and links use the real HTML elements for the job.
- **CSS:** one stylesheet with shared colours, type, corners and shadows. Grid and Flexbox handle layout, and the paper, tape and torn edges are drawn in CSS.
- **JavaScript:** written in TypeScript with React. Dragging, resizing and rotating use pointer events, so a mouse, pen and finger all work the same way. Undo treats each gesture as one step.
- **Storage:** boards are kept in the browser's IndexedDB, and uploaded photos are shrunk first so they fit.

| Where | What's there |
|---|---|
| [`scrapboard/src/screens`](scrapboard/src/screens) | The pages |
| [`scrapboard/src/editor`](scrapboard/src/editor) | Memory box, toolbar, undo and other editor parts |
| [`scrapboard/src/components`](scrapboard/src/components) | The board, the objects on it, menus and pop-ups |
| [`scrapboard/src/styles.css`](scrapboard/src/styles.css) | All the styles |

## Accessibility

Text meets WCAG AA contrast. Everything you can drag also works with keys and buttons. Photos have descriptions, and you can write your own for the ones you add. Animations are skipped if your device is set to reduce motion. It has been checked with automated tools and by keyboard, but not yet with people who use screen readers.

## Design notes

**Kept from paper.** The edges of the board matter most. A board that never runs out of room doesn't make you choose, so this one is always 36 × 24 inches, and photos arrive at the size of a real print. Nothing goes on the board automatically.

**Changed for the screen.** Anything can be undone, resized or moved without leaving a pinhole. Turning a photo over works better here than on a wall, because you can read the back without taking the board apart.

**Lost along the way.** You can't feel the paper, and a digital board doesn't hang in a room where people notice it. The shadows, the lift when you pick something up and the pin landing a moment later are there to bring a little of that back.

**The hardest part was small screens.** A whole board on a phone leaves each photo about as wide as a thumb. On phones the memory box becomes a drawer, the tools sit at the bottom, and writing opens in a full-size box.

## Known issues

- Boards stay in one browser. They don't move between devices, and clearing site data deletes them.
- iPhone HEIC photos can only be added in browsers that can open them, such as Safari. Elsewhere, convert them to JPEG first.
- The first sticker you cut downloads about 40 MB, and things that touch in the photo come out as one sticker.
- You can only select one thing at a time.
- A saved image shows the fronts of photos, not the writing on the backs.
- It has been tested in Chrome at phone, tablet and desktop sizes, but not on a wide range of real devices.

## What's next

- Back up a board to a file and open it on another device
- Select and move several things at once
- Zoom in on part of a board on a phone
- Test with people who use screen readers

## Credits

- **Built with** React, TypeScript and Vite, plus [idb-keyval](https://github.com/jakearchibald/idb-keyval), [html-to-image](https://github.com/bubkoo/html-to-image) and [@imgly/background-removal](https://github.com/imgly/background-removal-js) (AGPL).
- **Fonts:** Pinyon Script, Courier Prime and Newsreader (SIL Open Font License), and Alte Haas Grotesk by Yann Le Coroller.
- **Photos and pin artwork:** Allison Qiu.
- **Visual inspiration:** [a little love for you](https://alittleloveforyou.vercel.app).
