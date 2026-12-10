# diy memory boards

A place to make memory boards online, the way you would with a corkboard, printed photos and a box of pins.

**Try it:** <https://diy-boards.vercel.app/>

![The editor: a blue linen board with Polaroids, prints, a photo strip, a camera and notes pinned to it, beside the memory box of photos](docs/editor.jpg)

## Reflection

### Why I made it:

I enjoy scrapbooking, and I especially like creating personalized scrapbooks for my friends, because choosing the photos and writing the little notes is a way of showing someone which memories matter to me. However, scrapbooking also takes printed photos, supplies, space and a lot of time, which can keep people from ever starting. I made this site so that the experience could be more accessible to others, since all you need is a browser and a few photos you care about.

Even though it's online, I wanted it to keep what makes a handmade scrapbook meaningful. Photos go into a **memory box** first, and only the ones you choose get pinned up, which means that nothing lands on the board by accident. Once they're there, they behave like real prints: you can hang them with pins, tape or clips, write on them, and turn them over to read what's on the back. At the same time, you can do things that paper doesn't allow, such as resizing a photo, undoing a change, or starting a new board whenever you want.

### What I kept from paper:

When I make a scrapbook for a friend, the page only has so much room, so every photo on it is there because I chose it. I realized that this limit matters more than the texture of the paper. A screen could scroll forever, but a board that never runs out of room never asks you to choose, so I kept every board at 36 × 24 inches and let photos arrive at the size of a real print.

### What I changed for the screen:

Some things work better digitally than they do on a wall. Turning a photo over is the clearest example, because on a real board you would have to unpin it to read the back, whereas here the writing stays hidden until you go looking for it, which makes looking back feel like a small discovery.

### What gets lost:

Even so, a digital board can't replace the feeling of paper, and looking at a screen isn't the same as holding something a friend made for you. The shadows, the way an object lifts when you pick it up, and the pin that lands a moment after the photo are all attempts to bring some of that back, although I think of them as reminders of the real thing rather than replacements for it.

### What was harder than expected:

Small screens were the biggest challenge, since fitting a whole board on a phone leaves each photo only about as wide as a thumb. Instead of shrinking the desktop layout, I had to rethink it: the memory box became a drawer, the tools moved to the bottom of the screen, and writing opens in a full-size box. Testing also showed me that a feature can look finished and still fail in ways that matter. For example, the app once said a board was saved even when saving had failed, which taught me that honest feedback is part of the design and not just a technical detail.

### What I would do differently:

If I started again, I would design for phones and keyboards from the beginning, because adding them later meant going back over decisions that I thought were already settled.

## Project overview

### Goals:

To make scrapbooking more accessible by bringing it online, while keeping the parts that make it feel personal: choosing photos, arranging them and writing notes.

### Audience:

People who like the idea of scrapbooking but don't have the supplies, the wall space or the confidence to start, especially students who want to hold on to a semester, a trip or a group of friends.

### Scope:

The site covers making a board, decorating it, looking back on it and saving it as an image. Accounts, sharing and syncing between devices were left out on purpose, so that it stays a personal keepsake rather than a social platform.

### Success criteria:

| Goal | Execution |
|---|---|
| Someone new can start a board and pin a photo without being told how | The home page opens with a "start a cork board" button, and an empty board tells you what to do first. I still want to watch someone try it for the first time |
| Your boards are still there when you come back | Every change saves automatically in your browser, so you can pick up where you left off on the same device |
| You can use it on a phone, tablet or computer, with a mouse, touch or a keyboard | The layout changes to fit each screen size, and anything you can drag also works with buttons and keys. I tested the smaller sizes in Chrome on a computer, not on real devices |
| The text is easy to read, and you can do everything without a mouse | The colors pass automated WCAG AA contrast checks, and I tested the main steps by keyboard. I haven't tried it with people who use screen readers |

## Features

### What you can do:

- Pin up photos as prints, Polaroids, postcards or photo strips
- Cut your own stickers out of your photos
- Add notes, index cards and ticket stubs
- Write captions, and hidden messages on the backs of photos
- Choose a surface, from cork to linen to felt
- Look back at a finished board, or save it as an image

It works on phones, tablets and computers, with a mouse, touch or a keyboard.

### Pages:

| Page | Purpose |
|---|---|
| **My boards** | Start a board on any surface, or go back to one you've already made |
| **How it works** | Learn what the site is for, the four steps to making a board, how your boards stay private, and the keyboard keys |
| **Editor** | Add photos to your memory box, then pin, arrange and decorate them on the board |
| **Look back** | Enjoy a finished board without the tools, and pick things up to see what's on the back |

### Privacy:

There are no accounts, feeds or likes. Boards are made for you, not an audience. They're saved only in the browser you made them in, so nobody else can see them. Clearing your browser's data deletes them, so save an image of any board you want to keep.

### Accessibility:

Because the app depends so heavily on dragging, I wanted to make sure that it wasn't the only way to use it, so everything you can drag also works with keys and buttons. Text meets WCAG AA contrast, photos have descriptions that you can write yourself for the ones you add, and animations are skipped if your device is set to reduce motion. Although it has been checked with automated tools and by keyboard, it hasn't yet been tested with people who use screen readers, which I see as the most important next step.

## Setup

### Run it yourself:

You need [Node](https://nodejs.org) 18 or newer.

```bash
git clone https://github.com/allisonqiu10/diy-boards.git
cd diy-boards/scrapboard
npm install
npm run dev
```

Then open <http://localhost:5183>. `npm run build` checks the code and makes the finished site in `scrapboard/dist/`. The live site is hosted on Vercel and updates whenever `main` changes.

### How it's made:

- **HTML:** every page has one main area and one main heading. Pop-ups, forms, tables and links use the real HTML elements for the job.
- **CSS:** one stylesheet with shared colors, type, corners and shadows. Grid and Flexbox handle layout, and the paper, tape and torn edges are drawn in CSS.
- **JavaScript:** written in TypeScript with React. Dragging, resizing and rotating use pointer events, so a mouse, pen and finger all work the same way. Undo treats each gesture as one step.
- **Storage:** boards are kept in the browser's IndexedDB, and uploaded photos are shrunk first so they fit.

| Where | What's there |
|---|---|
| [`scrapboard/src/screens`](scrapboard/src/screens) | The pages |
| [`scrapboard/src/editor`](scrapboard/src/editor) | Memory box, toolbar, undo and other editor parts |
| [`scrapboard/src/components`](scrapboard/src/components) | The board, the objects on it, menus and pop-ups |
| [`scrapboard/src/styles.css`](scrapboard/src/styles.css) | All the styles |

## Known issues

- Boards stay in one browser. They don't move between devices, and clearing site data deletes them.
- iPhone HEIC photos can only be added in browsers that can open them, such as Safari. Elsewhere, convert them to JPEG first.
- The first sticker you cut downloads about 40 MB, and things that touch in the photo come out as one sticker.
- You can only select one thing at a time.
- A saved image shows the fronts of photos, not the writing on the backs.
- It has been tested in Chrome at phone, tablet and desktop sizes, but not on a wide range of real devices.

## Future work

- Back up a board to a file and open it on another device
- Select and move several things at once
- Zoom in on part of a board on a phone
- Test with people who use screen readers

## Credits

- **Built with** React, TypeScript and Vite, plus [idb-keyval](https://github.com/jakearchibald/idb-keyval), [html-to-image](https://github.com/bubkoo/html-to-image) and [@imgly/background-removal](https://github.com/imgly/background-removal-js) (AGPL).
- **Fonts:** Pinyon Script, Courier Prime and Newsreader (SIL Open Font License), and Alte Haas Grotesk by Yann Le Coroller.
- **Photos and pin artwork:** Allison Qiu.
- **Visual inspiration:** [a little love for you](https://alittleloveforyou.vercel.app).
