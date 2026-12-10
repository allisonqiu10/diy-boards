# diy memory boards

A working prototype for the Writing Across Media remediation project: a physical pinboard of printed photos, Polaroids, photo strips, postcards, stickers and pins, translated into an interactive web app. It runs entirely in the browser, with no accounts or server.

**Central question:** how can digital media give more creative freedom while keeping the intentionality and personal meaning of physical scrapbooking?

**Short answer:** the app keeps the *board*, a defined physical object with real proportions, and gives up the *material*: anything can be resized, turned over, rearranged and undone. Selection, the step that gave the physical board its meaning, happens on purpose. Photos go into a **memory box** first, and only the ones you choose get pinned up.

**Live site:** <https://diy-boards.vercel.app/>

![The editor: a blue linen board with Polaroids, prints, a photo strip, a camera and notes pinned to it, beside the memory box of photos](docs/editor.jpg)

**Contents:** [Features](#features) · [Run it](#run-it) · [Deploying](#deploying) · [How it uses HTML, CSS and JavaScript](#how-it-uses-html-css-and-javascript) · [Accessibility](#accessibility) · [Responsive design](#responsive-design) · [Design](#product-structure) · [Reflection](#how-the-remediation-questions-shaped-the-design) · [Known limitations](#known-limitations) · [Credits](#credits) · [Code map](#code-map)

## Features

- **Boards:** make as many as you like, on six surfaces (cork, mist, linen, kraft, felt, white). Open, edit or take them down from the home page.
- **Memory box:** upload photos, then choose which ones earn a spot on the board.
- **Photos:** show them as a print, Polaroid, postcard or on a camera screen. Caption them and write on the back.
- **Frames and photo strips:** fill empty frames, or print a strip from 2–4 photos.
- **Stickers:** cut your own out of any photo, on your device.
- **Notes:** index cards, sticky notes, notebook pages and ticket stubs.
- **Arranging:** drag, resize, rotate, layer, duplicate, undo and redo, with a mouse, a finger or the keyboard.
- **Private to you:** every visitor gets their own space, starting with one example board. Boards are saved only in the browser that made them, so nobody else can see them, even with a link. They're still there when you come back.
- **Keeping:** saves automatically, and exports a board as a PNG.

---

## Run it

Requires Node 18+.

```bash
cd scrapboard
npm install
npm run dev
```

Open <http://localhost:5183>. `npm run build` type-checks the project and writes the production site to `dist/`, and `npm run preview` serves that build. There are no accounts, keys or environment variables to set up.

### A five-minute test path

1. **Home:** one example board, **Senior Year**, hangs under "past boards". Click it to *look back* at it.
2. **Look back:** click the Polaroid. It lifts off the board. Click it again (or press **Turn it over**) and read the back. Press Esc to put it back.
3. Click **Edit board**.
4. **Pick up and move:** drag any photo. It lifts with a deeper shadow and settles when you let go.
5. **Resize:** drag a corner handle. A badge shows the real-world size ("4 × 6 in · actual size"), and the photo settles at actual size as you pass it.
6. **Rotate:** drag the dark round handle above the selection. It settles at 0°/90°. Hold Shift to snap to 15° steps.
7. **Reformat:** with a photo selected, switch Print / Polaroid / Postcard in the floating toolbar. Change how it's held up: pin, tape, photo corners or nothing.
8. **Write on the back:** click **Back** in the toolbar (or double-click a print) and type. **Caption** writes under a Polaroid or strip.
9. **Memory box → board:** in the left panel (a drawer along the bottom on phones), click **Add photos** and choose images from your computer. They wait in the box. Click one, or drag it onto the cork, to pin it. Try **Make a photo strip**: choose 2–4 photos, then **Print strip**.
10. **Frames** tab: place an empty Polaroid, photo strip or camera frame, then drop photos from the Photos tab into it (or select the frame and click a photo).
11. **Stickers** tab: click **Make a sticker** and upload a photo of something (keychains, a ticket, friends). It cuts out each item as its own die-cut sticker in **Your stickers**. The first run downloads the cut-out model (about 40 MB), and after that it takes a few seconds. Under **Pins & clips**, click a chrome heart, star, rhinestone or clip to hang the selected photo with it (or drag one onto a photo).
12. **Notes** tab: add an index card (type straight away), a sticky note, a notebook page or a ticket stub.
13. Use **⋯** in the toolbar to resize, rotate, reorder or duplicate something, or to describe a photo for screen readers. Press **Delete** to take something down, and **⌘Z / ⇧⌘Z** to undo and redo.
14. Change the surface (top bar: Mist, Cork, Linen, Kraft, Felt, White), then click **Save image** to download the board as a PNG.
15. Go back home. The preview has updated. Scroll over the big board (or swipe it, or use the arrow keys) to spin through the surfaces, then click it to start a new one.

### Keyboard shortcuts

| Key | Action |
|---|---|
| Tab | Move between objects on the board (focus selects), and from an object to its toolbar |
| Arrows / Shift + arrows | Nudge 2 px / 12 px. In the toolbar and menus, move between buttons |
| + and − | Bigger, smaller |
| , and . | Rotate 5° left, right |
| Delete / Backspace | Take the object down |
| ⌘Z, ⇧⌘Z (or ⌘Y) | Undo, redo |
| ⌘D | Duplicate |
| [ and ] | Send to back, bring to front |
| Enter | Write on the selected object: a note's text, a Polaroid's caption, or the back of a photo |
| Esc | Finish writing / deselect |
| ⌘S | Save now (it also saves automatically) |

## Deploying

The live site is hosted on **Vercel** (Hobby plan) and deploys straight from this repo. Visitors don't need a Vercel or GitHub account.

- **To update the live site,** commit and push to `main`. Vercel rebuilds and publishes automatically, usually within a minute. Pushes to other branches get their own preview links, which need a Vercel login.
- **Project settings** (Vercel → info-303-project → Settings → Build and Deployment): Framework preset **Vite**, Root Directory **`scrapboard`**, Build Command **`npm run build`**, Output Directory **`dist`**. No environment variables are needed.
- **Share only the production URL,** `diy-boards.vercel.app`. The original address, `info-303-project.vercel.app`, shows the same site and stays up because boards are saved per address: a board made at one doesn't appear at the other. The per-deployment URLs Vercel generates (`info-303-project-<hash>-….vercel.app`) are protected and ask for a login.
- Hash routing (`#/board/…`) and the relative Vite `base` mean no rewrites or extra config are needed.

---

## How it uses HTML, CSS and JavaScript

| | Where to look |
|---|---|
| **HTML** | Each screen has one `<main>` and one `<h1>`, with headings in order (`<h1>` site, `<h2>` past boards, `<h3>` each board). Boards are `<article>`s, the memory box is an `<aside>`, choices are real `<fieldset>`s and radio buttons, pop-ups are native `<dialog>`s, and moving between screens uses real links. |
| **CSS** | One stylesheet built on custom properties for colour, type, corners and shadows. Grid lays out the home page, photo grids and forms. Flexbox handles bars, toolbars and the editor. Notched tickets, torn paper and tape are masks, clip-paths and gradients, not images. 3D transforms turn photos over, and media queries adapt to size, touch and reduced motion. |
| **JavaScript** | TypeScript throughout. React renders the interface from state. The undo history is a reducer that records each gesture as one step ([useHistory.ts](scrapboard/src/editor/useHistory.ts)). Photo shrinking, surface textures and sticker die-cutting are written directly against the Canvas API. |
| **DOM manipulation** | Beyond React: measuring objects to place the toolbar and resize handles, finding what's under a dropped photo with `elementsFromPoint`, managing keyboard focus, `ResizeObserver` to fit the board to any window, and the Web Animations API for the photo booth ([StripPrinter.tsx](scrapboard/src/editor/StripPrinter.tsx)). |
| **Event handling** | Pointer events for drag, resize and rotate, so one code path covers mouse, pen and touch. Also wheel, drag-and-drop, double-click, keyboard shortcuts, `hashchange` for routing, and `pagehide`/`visibilitychange` to save before the page goes away ([Editor.tsx](scrapboard/src/screens/Editor.tsx)). |
| **Browser storage** | Boards and stickers live in IndexedDB, because photos are too big for `localStorage`. `localStorage` only remembers that the example board has been set up ([store.ts](scrapboard/src/store.ts)). |

## Accessibility

Built to WCAG 2.2 AA.

- **Contrast:** all interface text is at least 4.5:1. Secondary text was darkened from `#8D8888` (about 2.8:1 on the page) to `#625D5D`, in the same warm grey family.
- **Keyboard:** everything that can be dragged also has a key and a button: move, resize, rotate, reorder, write, hang and remove. The toolbar is a single Tab stop with arrow keys inside it, so a full board doesn't mean hundreds of Tab presses. The editor starts with a "Skip to the board" link.
- **Dialogs:** focus moves in, stays in, and returns to whatever opened them. Escape closes them.
- **Descriptions:** every object announces what it is, what it shows, its caption, and whether there's writing on the back. The sample photos have written descriptions, and **⋯ → Describe for screen readers** adds one to your own.
- **Announcements:** sizes, angles, saves, errors, progress and the back of a turned-over photo are read out.
- **Touch:** controls are at least 24 px everywhere and mostly 40–44 px on phones, and resize handles have larger invisible grab areas.
- **Motion:** with reduced motion turned on, animations are skipped and a new strip goes straight to the board.

**How it was checked:** axe-core with the WCAG 2.2 AA and best-practice rules, plus HTML validation, on 19 states of the app at three widths, along with scripted keyboard and touch tests. It hasn't been tested with a person who uses a screen reader, which would be the next step.

## Responsive design

| Width | What changes |
|---|---|
| Over 900 px | The memory box sits beside the board and the toolbar floats above the selected object. |
| 900 px and under, or a phone on its side | The board gets the full width. The memory box becomes a drawer along the bottom, and the toolbar docks above it and wraps, so no action is cut off. |
| 720 px and under | The editor's top bar splits into two rows and the home page becomes one column. |

A 36 × 24 in board is small on a phone, so two things change. Text opens in a full-size field while the object updates live on the board, and handles get bigger and reach outward so small photos can still be dragged from the middle. Nothing scrolls sideways at 320, 390, 768, 1024 or 1440 px.

## Product structure

```
Home (past boards)      ──►  Look back (completed view)  ◄──►  Editor
   boards hung on a wall         no tools, pick up & turn         memory box + board +
   live previews, new board      objects over, save image         contextual toolbar
```

| Screen | What it does |
|---|---|
| **Home** | A wheel of empty surfaces for starting a board, with past boards below. Each board hangs on a nail as a live miniature of its real contents (it's the same renderer, scaled down). Shows title, date and what's on it. You can open, edit, take down (with confirmation) or hang a new board. |
| **Editor** | The **memory box** (Photos, Frames, Stickers, Notes) and the **board**, a framed 36 × 24 in surface, filling the rest. A floating toolbar appears only for the selected object. The footer shows how full the board feels and a hint for whatever is selected. |
| **Look back** | The board on a wall with its title, with no editing chrome. Hover lifts objects slightly. Clicking one *picks it up* into your hands, where you can turn it over. Edit board and Save image are the only actions. |

## Interaction model

- **Direct manipulation first.** No inspector panels or numeric fields. You move things by moving them, with keys and buttons as an equal second way.
- **Selection = picking something up.** Click to select, drag to lift (shadow deepens, object rises), release to set it down.
- **Uniform resize from the corners.** Objects keep their proportions, as real photos do. Size is shown in inches, not pixels.
- **Rotation with gentle snapping** at 0°/±90°, plus Shift for 15° steps.
- **Progressive disclosure.** Nothing on screen relates to an object until you select one. The toolbar shows only that object's controls. Layering and duplicate live behind **⋯**.
- **Every gesture is one undo step.** A drag, resize, rotation or typing session undoes in one go, not pixel by pixel.
- **Autosave with visible state.** The top bar shows "Saving…" and then "✓ Saved 2:41 PM". Leaving the editor or closing the tab saves first. If a save fails, the app says so, and warns you before you leave.

## Visual direction

Warm greige paper and near-black ink, with script headings over a tightly set grotesk and typewriter labels, inspired by a handmade gift-site aesthetic. It's inspired by hand-lettered planner and vision-board pages, and keeps the physical-object feel from Roam (paper corners, layered shadows, pins and tape).

| Element | Choice | Why |
|---|---|---|
| Colour | Warm greige page `#E9E6E3` lit softly from the top, translucent white panels with hairline borders, near-black ink `#0D0D0D`, warm grey `#625D5D` for secondary text, and soft paper tints (sage, blush, butter, lavender) for sticky notes | Quiet and handmade. The neutral room lets the photos supply the colour, like a gift box that lets what's inside stand out. |
| Type | **Pinyon Script** for display only, used sparingly: the home title, the "past boards" heading and the memory box heading. **Alte Haas Grotesk**, tightly tracked, for everything else; **Courier Prime** also sets small uppercase labels like dates, including notes, captions and the backs of photos. **Courier Prime** for typed notes. **Newsreader**, a book serif in blue ink, for ticket stubs, modelled on a printed festival pass. | The script gives the pages the feel of a keepsake album's title page. Keeping it to headings means notes and captions stay easy to read at small sizes. Courier is for printed ephemera. |
| Corners | 2 px on every paper object, pills on every control, 16–24 px on panels | Objects you could hold look like paper. Things you press look like buttons. |
| Shadows | Layered, slightly blue "photo" shadows that deepen when an object is lifted. Stickers use drop shadows that follow their cut-out shape. | Depth is the main way the board feels tactile. |
| Materials | A pale wood frame. Surfaces: Cork (like the original), Mist (blue-grey linen), Linen, Kraft, Felt, White. Shiny pins and binder clips, push pins that cast shadows, photo corners, glossy prints, a lined index card, a torn notebook page, a perforated ticket stub. | Each object is recognisable from its material, not from a label. Cork stays available as a direct link to the physical board. |
| Assets | Photos, the camera frame and the chrome/rhinestone pins from Allison's portfolio. Stickers are made by the user from their own photos. | Real personal keepsakes, not stock clip art. Themed around school life, not travel. |

Things deliberately avoided: dashboards, likes and counts, infinite canvas, layer panels.

---

## How the remediation questions shaped the design

### 1. What is preserved from physical scrapbooking

| Physical | Digital translation |
|---|---|
| A board of fixed size | A 36 × 24 in board with a frame. Not infinite, no zoom-out. |
| Prints in fixed sizes | Every object has a real-world size (4×6 print, 3.5×4.25 Polaroid, 6×4 postcard, 2×6 strip, 3×5 index card). New photos are pinned at **actual size**. |
| Pins, so you can rearrange | Every photo or note is hung with something you choose: a push pin, chrome heart, chrome star, crystal star, rhinestone, bead, binder clip, tape or photo corners. They **keep their real size** when you enlarge a photo, as real pins would. |
| Choosing what makes the cut | The **memory box**. Uploads never land on the board automatically. |
| Stickers and postcards carry meaning without captions | **Your stickers**: cut out of your own photos, so the stickers are your actual keepsakes. Ticket stubs and notes too. Writing is optional and happens where it would physically: on a note, a Polaroid's border, or the back of a photo. |
| Writing on the back of a photo | **Turn it over.** Every photo, strip and note has a back. |
| Photo strips, Polaroids, a digital camera | Empty **frames** (Polaroid, photo strip, camera, print, postcard) you place first and fill with photos, like slotting prints into frames. There's also a quick strip builder. |
| Primarily for you | No accounts, sharing or audience. Boards are saved only in your own browser. |

### 2. Limitations removed (new affordances)

Free resizing (45–240% of real size), rotation, unlimited layering and re-layering, changing a photo's format after the fact (print → Polaroid), swapping the board's surface, duplicating, undo/redo, multiple boards, autosave and export to an image. **The constraint that remains is space.** That one carried meaning.

### 3. What is lost

- **Touch and weight.** You can't feel glossy paper or the push of a pin. The shadows, lift and settle animations, and the pin landing after the photo are visual stand-ins, not replacements.
- **Scarcity.** A printed photo was a decision that cost money. A digital photo costs nothing, which is why the memory box exists.
- **Accident and wear.** No fading, curling, creases, or a pin hole left after you move something. Undo erases the history the physical board kept.
- **Presence in a room.** The physical board was a conversation starter because people saw it on the wall. A digital board has to be opened.

### 4. How the interface affects which memories users select

- **Two steps by design:** box → board. The box shows "**8 of 10 pinned**", making it visible that some memories were left out on purpose (see the Senior Year example).
- **Real-size placement** makes a photo look small on a 36 × 24 in board. If you want it bigger, enlarging it is a conscious choice.
- **The fullness meter** ("Plenty of room → Taking shape → Nicely full → Almost no room left") never blocks you. Near full it asks: *"is there something you'd take down to make room?"* That's the physical constraint reframed as a question rather than a wall.
- **No bulk "add all" to the board,** and no grid auto-layout. Each object is placed one at a time.

### 5. How interactivity changes revisiting

The physical board showed everything at once. **Look back** adds a second layer. You can *pick up* a memory and **turn it over** to read what you wrote on the back, which reveals more about each memory the longer you spend with the board. Look back is separate from editing so revisiting isn't interrupted by tools, the way you'd look at a finished board rather than work on it.

### 6. How the digital medium affects the audience

The board is still for you and your future self by default. **Save image** turns it into something you *could* show someone, matching the original's role as an occasional conversation starter. There is deliberately no public link, feed or reactions (P2, out of scope), because an audience changes what people choose to pin.

---

## Self-critique (senior design review)

| Area | Assessment |
|---|---|
| **Visual hierarchy** | Strong. The board is the largest, most saturated thing on screen, and the interface is white and quiet. The toolbar only appears with a selection. *Weakness:* the top bar holds a lot of controls, which is why it needs two rows on a phone. |
| **Ease of use** | First-time users succeed with click-to-add (no dragging needed) and contextual hints in the footer. Double-click to write is a common pattern, but it's also exposed as visible buttons (**Write**, **Back**). *Weakness:* on the smallest phones a photo is about 50 px wide, so precise arranging is easier on a larger screen. |
| **Interaction clarity** | Lift, settle and pin-in animations make state changes legible. Resize shows physical inches instead of a percentage. *Weakness:* there's no multi-select, so rearranging many items is one at a time. That fits the "deliberate" theme, but it slows down big reorganisations. |
| **Consistency** | One renderer powers the shelf preview, editor, viewer and export, so a board looks identical everywhere. Corner and shadow rules come from Roam's system. The palette and type are one consistent greige, black ink, Pinyon and Alte Haas set. |
| **Accessibility** | Every action works from the keyboard, text meets AA contrast, and objects have spoken descriptions. See [Accessibility](#accessibility). *Gap:* descriptions say what each object is, but not how the composition fits together ("top left, overlapping a sticker"). |
| **Emotional quality** | The strongest part: writing on the backs, the torn notebook page, the ticket stub, the pin landing a beat after the photo. Sample content uses real-sounding personal notes, not lorem ipsum. |
| **Faithfulness to the original pinboard** | The Cork surface and push pins match the materiality project directly. Cork also leads the home page. Photo strips, Polaroids, postcards and stickers are all present. |
| **Effectiveness as remediation** | The memory box, real-size placement and the soft fullness nudge each turn a physical constraint into an interaction, rather than describing the idea in text. "Turn it over" is the clearest *new* affordance that still feels physical. |

Features considered and left out on purpose: free-form drawing, filters, AI layout, templates, an infinite canvas, cloud sync, sharing. Each would make the app look more capable while weakening the argument.

---

## Known limitations

- **Storage is local only** (IndexedDB in one browser). Clearing site data deletes boards, and boards don't move between devices.
- **Uploaded photos are downscaled** to 1400 px JPEG so boards stay small enough to keep. HEIC (iPhone default) only works in browsers that can decode it, which is Safari. Elsewhere, export as JPEG first.
- **Export** renders the board at 2× (about 2980 × 2020 px) with `html-to-image`. The turned-over backs of photos aren't included, only the board as it hangs.
- **No multi-select, group or lock.**
- **Touch:** you tap a photo in the memory box to pin it. Dragging it out of the box needs a mouse.
- **The home page wheel** uses the scroll gesture, so with the pointer over the big board, scrolling spins the surfaces instead of moving the page. Scroll from anywhere else to reach past boards.
- **Fullness** is an estimate (total object area, ignoring overlap). It's meant as a feeling, not a measurement.
- **The example board** uses photos from the portfolio project. Its notes and captions are examples.
- **Sticker cut-outs** run on-device with `@imgly/background-removal` (an ONNX segmentation model). Your photo never leaves the browser, but the model files (about 40 MB) are downloaded from IMG.LY's CDN the first time and then cached. Offline, it falls back to a simple "flood-fill from the edges" cut-out that works best on plain backgrounds. Separate objects become separate stickers (up to 6 per photo). Objects that touch each other come out as one sticker. The library is AGPL-licensed, which is fine for this class prototype but would matter for a commercial product.
- **Your stickers** are shared across all boards and stored in this browser only. If you delete every board, the home page offers to bring the example board back.
- **P2 features** (collaboration, sharing, discovery, accounts, cloud) are intentionally not built.

## Future improvements

- Back up a board to a file and open it on another device.
- Select several objects at once.
- Describe where objects sit in relation to each other for screen readers.
- Let a phone user zoom in on part of the board.
- Test with screen reader users and on a wider range of phones.

## Credits

- **Photos and camera frame, chrome and rhinestone pins:** Allison's portfolio.
- **Fonts:** Pinyon Script, Courier Prime and Newsreader (SIL Open Font License). Alte Haas Grotesk by Yann Le Coroller (free font).
- **Libraries:** React, Vite and TypeScript. [`idb-keyval`](https://github.com/jakearchibald/idb-keyval) for IndexedDB, [`html-to-image`](https://github.com/bubkoo/html-to-image) for export, and [`@imgly/background-removal`](https://github.com/imgly/background-removal-js) for stickers (AGPL).
- **About the history:** photos and fonts that are no longer used were removed from this repo's commit history before it was made public.
- **Visual reference:** the paper-and-ink styling was inspired by <https://alittleloveforyou.vercel.app>.

## Code map

The app is in [`scrapboard/`](scrapboard).

```
scrapboard/src/
  types.ts            board + object model (photo, strip, sticker, note, tape)
  geometry.ts         real-world sizes (40 px = 1 in), bounds, fullness
  catalog.ts          pins, tape, note tints, surfaces
  alt.ts              spoken descriptions of photos and objects
  hooks.ts            screen size, page titles and focus between screens
  textures.ts         generated cork/linen/kraft/felt/paper tiles
  seed.ts             the example board new visitors start with
  store.ts            IndexedDB persistence, photo downscaling
  stickerize.ts       background removal and die-cut borders
  exportBoard.ts      PNG export
  components/
    BoardSurface.tsx  framed board, shared by shelf, editor, viewer, export
    ElementView.tsx   how each object looks: fronts, backs, pins, tape, corners
    Modal.tsx         dialogs: focus, Escape, return
    Menu.tsx          pop-up menus with arrow keys
  editor/
    useHistory.ts     undo/redo with gesture grouping
    MemoryBox.tsx     the side panel, or drawer on small screens
    SelectionToolbar.tsx
    StripPrinter.tsx  the photo booth animation
    TextSheet.tsx     full-size writing field on small screens
    DescribeDialog.tsx
  screens/
    Shelf.tsx  Editor.tsx  Viewer.tsx  Missing.tsx
```

Stack: React 18, TypeScript, Vite. Drag, resize and rotate use plain pointer events (no canvas library), so every object is real DOM that can be styled like paper. The sticker and export libraries load only when you use them, so they don't slow the first visit.
