# Pinned — a digital scrapboard

A working prototype for the Writing Across Media remediation project: a physical pinboard of printed photos, Polaroids, photo strips, postcards, stickers and pins, translated into an interactive web app.

**Central question:** how can digital media give more creative freedom while keeping the intentionality and personal meaning of physical scrapbooking?

**Short answer:** the app keeps the *board*, a defined physical object with real proportions, and gives up the *material*: anything can be resized, turned over, rearranged and undone. Selection, the step that gave the physical board its meaning, happens on purpose. Photos go into a **memory box** first, and only the ones you choose get pinned up.

**Live prototype:** <https://info-303-project.vercel.app/>

The earlier GitHub Pages copy (<https://allisonqiu10.github.io/info-303-site/>) is still online. Boards are saved per web address in each browser, so anything saved on the GitHub Pages copy stays there and doesn't appear on the Vercel site.

---

## Deploying

The live site is hosted on **Vercel** (Hobby plan) and deploys straight from this private repo, `allisonqiu10/info-303-project`. Visitors don't need a Vercel or GitHub account.

- **To update the live site,** commit and push to `main`. Vercel rebuilds and publishes automatically, usually within a minute. Pushes to other branches get their own preview links, which need a Vercel login.
- **Project settings** (Vercel → info-303-project → Settings → Build and Deployment): Framework preset **Vite**, Root Directory **`scrapboard`**, Build Command **`npm run build`**, Output Directory **`dist`**. No environment variables are needed.
- **Share only the production URL** (`info-303-project.vercel.app`). The per-deployment URLs Vercel generates (`info-303-project-<hash>-….vercel.app`) are protected and ask for a login.
- Hash routing (`#/board/…`) and the relative Vite `base` mean no rewrites or extra config are needed.

### Legacy GitHub Pages copy

Before Vercel, the site was published to GitHub Pages from a separate public repo (`info-303-site`) that holds a snapshot of these files. That copy is still up. To refresh it, commit here and run this from the `info 303` folder:

```bash
./scripts/publish-site.sh
```

## Run it

Requires Node 18+.

```bash
cd scrapboard
npm install
npm run dev
```

Open <http://localhost:5183>. No accounts, keys or network services. Everything is saved in your browser (IndexedDB).

`npm run build` builds a static version into `dist/` (tested; it builds cleanly).

### A five-minute test path

1. **Shelf:** three sample boards hang on the wall (Senior Year, Club Mems, Summer '25). Click **Senior Year** to *look back* at it.
2. **Look back:** click the Polaroid. It lifts off the board. Click it again (or press Space) to **turn it over** and read the back. Press Esc to put it back.
3. Click **Edit board**.
4. **Pick up and move:** drag any photo. It lifts with a deeper shadow and settles when you let go.
5. **Resize:** drag a corner handle. A badge shows the real-world size ("4 × 6 in · actual size"), and the photo settles at actual size as you pass it.
6. **Rotate:** drag the dark round handle above the selection. It settles at 0°/90°. Hold Shift to snap to 15° steps.
7. **Reformat:** with a photo selected, switch Print / Polaroid / Postcard in the floating toolbar. Change how it's held up: pin, tape, photo corners or nothing.
8. **Write on the back:** click **Back** in the toolbar (or double-click a print) and type. Double-click a Polaroid to caption it.
9. **Memory box → board:** in the left panel, click **Add photos** and choose images from your computer. They wait in the box. Click one, or drag it onto the cork, to pin it. Try **Make a photo strip**: choose 2–4 photos, then **Print strip**.
10. **Frames** tab: place an empty Polaroid, photo strip or camera frame, then drop photos from the Photos tab into it (or select the frame and click a photo).
11. **Stickers** tab: click **Make a sticker** and upload a photo of something (keychains, a ticket, friends). It cuts out each item as its own die-cut sticker in **Your stickers**. The first run downloads the cut-out model (about 40 MB), and after that it takes a few seconds. Under **Pins & clips**, click a chrome heart, star, rhinestone or clip to hang the selected photo with it (or drag one onto a photo).
12. **Notes** tab: add an index card (type straight away), a sticky note, a notebook page or a ticket stub.
13. Use **⋯** in the toolbar to bring something to the front or send it to the back. Press **Delete** to take something down, and **⌘Z / ⇧⌘Z** to undo and redo.
14. Change the surface (top bar: Sky, Cork, Linen, Kraft, Felt, White), then click **Image** to download the board as a PNG.
15. Go back to the shelf. The preview has updated. Click **New board** to hang an empty one and see the empty states.

### Keyboard

| Key | Action |
|---|---|
| Tab | Move between objects on the board (focus selects) |
| Arrows / Shift + arrows | Nudge 2 px / 12 px |
| Delete / Backspace | Take the object down |
| ⌘Z, ⇧⌘Z (or ⌘Y) | Undo, redo |
| ⌘D | Duplicate |
| [ and ] | Send to back, bring to front |
| Enter | Write on a selected note |
| Esc | Finish writing / deselect |
| ⌘S | Save now (it also saves automatically) |

---

## Product structure

```
My scrapboards (shelf)  ──►  Look back (completed view)  ◄──►  Editor
   boards hung on a wall         no tools, pick up & turn         memory box + board +
   live previews, new board      objects over, save image         contextual toolbar
```

| Screen | What it does |
|---|---|
| **My scrapboards** | Each board hangs on a nail as a live miniature of its real contents (it's the same renderer, scaled down). Shows title, date and what's on it. You can open, edit, take down (with confirmation) or hang a new board. |
| **Editor** | The **memory box** on the left (Photos, Stickers, Notes) and the **board**, a framed 36 × 24 in surface, filling the rest. A floating toolbar appears only for the selected object. The footer shows how full the board feels and a hint for whatever is selected. |
| **Look back** | The board on a wall with its title, with no editing chrome. Hover lifts objects slightly. Clicking one *picks it up* into your hands, where you can turn it over. Edit board and Save image are the only actions. |

## Interaction model

- **Direct manipulation only.** No inspector panels or numeric fields. You move things by moving them.
- **Selection = picking something up.** Click to select, drag to lift (shadow deepens, object rises), release to set it down.
- **Uniform resize from the corners.** Objects keep their proportions, as real photos do. Size is shown in inches, not pixels.
- **Rotation with gentle snapping** at 0°/±90°, plus Shift for 15° steps.
- **Progressive disclosure.** Nothing on screen relates to an object until you select one. The toolbar shows only that object's controls. Layering and duplicate live behind **⋯**.
- **Every gesture is one undo step.** A drag, resize, rotation or typing session undoes in one go, not pixel by pixel.
- **Autosave with visible state.** The top bar shows "Saving…" and then "✓ Saved 2:41 PM". Leaving the editor flushes the save first.

## Visual direction

Warm greige paper and near-black ink, with script headings over a tightly set grotesk and typewriter labels, inspired by a handmade gift-site aesthetic. It's inspired by hand-lettered planner and vision-board pages, and keeps the physical-object feel from Roam (paper corners, layered shadows, pins and tape).

| Element | Choice | Why |
|---|---|---|
| Colour | Warm greige page `#E9E6E3` lit softly from the top, translucent white panels with hairline borders, near-black ink `#0D0D0D`, warm grey `#8D8888` for secondary text, and soft paper tints (sage, blush, butter, lavender) for sticky notes | Quiet and handmade. The neutral room lets the photos supply the colour, like a gift box that lets what's inside stand out. |
| Type | **Pinyon Script** for display only, used sparingly: the home title, the "past boards" heading and the memory box heading. **Alte Haas Grotesk**, tightly tracked, for everything else; **Courier Prime** also sets small uppercase labels like dates, including notes, captions and the backs of photos. **Courier Prime** for typed notes. **Newsreader**, a book serif in blue ink, for ticket stubs, modelled on a printed festival pass. | The script gives the pages the feel of a keepsake album's title page. Keeping it to headings means notes and captions stay easy to read at small sizes. Courier is for printed ephemera. |
| Corners | 2 px on every paper object, pills on every control, 16–24 px on panels | Objects you could hold look like paper. Things you press look like buttons. |
| Shadows | Layered, slightly blue "photo" shadows that deepen when an object is lifted. Stickers use drop shadows that follow their cut-out shape. | Depth is the main way the board feels tactile. |
| Materials | A white-painted frame. Surfaces: Sky (blue linen, the default), White, Cork (like the original), Linen, Kraft, Felt. Shiny pins and binder clips, push pins that cast shadows, photo corners, glossy prints, a lined index card, a torn notebook page, a perforated ticket stub. | Each object is recognisable from its material, not from a label. Cork stays available as a direct link to the physical board. |
| Assets | Photos, the camera frame and the chrome/rhinestone pins from Allison's portfolio. Stickers are made by the user from their own photos. | Real personal keepsakes, not stock clip art. Themed around school life, not travel. |

Things deliberately avoided: gradients as decoration, glassmorphism, dashboards, likes and counts, infinite canvas, layer panels.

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
| Primarily for you | No accounts, sharing or audience. The app says boards are "saved in this browser only — your boards stay with you." |

### 2. Limitations removed (new affordances)

Free resizing (45–240% of real size), rotation, unlimited layering and re-layering, changing a photo's format after the fact (print → Polaroid), swapping the board's surface, duplicating, undo/redo, multiple boards, autosave and export to an image. **The constraint that remains is space.** That one carried meaning.

### 3. What is lost

- **Touch and weight.** You can't feel glossy paper or the push of a pin. The shadows, lift and settle animations, and the pin landing after the photo are visual stand-ins, not replacements.
- **Scarcity.** A printed photo was a decision that cost money. A digital photo costs nothing, which is why the memory box exists.
- **Accident and wear.** No fading, curling, creases, or a pin hole left after you move something. Undo erases the history the physical board kept.
- **Presence in a room.** The physical board was a conversation starter because people saw it on the wall. A digital board has to be opened.

### 4. How the interface affects which memories users select

- **Two steps by design:** box → board. The box shows "**8 of 10 pinned**", making it visible that some memories were left out on purpose (see the Senior Year sample).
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
| **Visual hierarchy** | Strong. The board is the largest, most saturated thing on screen, and the interface is white and quiet. The toolbar only appears with a selection. *Weakness:* the top bar has six controls on the right. "Image" could move behind a menu. |
| **Ease of use** | First-time users succeed with click-to-add (no dragging needed) and contextual hints in the footer. Double-click to write is a common pattern, but it's also exposed as visible buttons (**Write**, **Back**). *Weakness:* the corner handles and rotate handle are mouse-sized. Touch works, but they're small on a tablet. |
| **Interaction clarity** | Lift, settle and pin-in animations make state changes legible. Resize shows physical inches instead of a percentage. *Weakness:* there's no multi-select, so rearranging many items is one at a time. That fits the "deliberate" theme, but it slows down big reorganisations. |
| **Consistency** | One renderer powers the shelf preview, editor, viewer and export, so a board looks identical everywhere. Corner and shadow rules come from Roam's system. The palette and type are one consistent greige, black ink, Pinyon and Alte Haas set. |
| **Accessibility** | Body text and controls meet contrast on white and pale blue. Every icon button has a label and tooltip. Focus rings are blue. Tabbing onto an object selects it, and arrows move it. Reduced-motion is respected. *Gaps:* objects can't be resized or rotated from the keyboard, and screen-reader descriptions of a composition ("a Polaroid, top left, overlapping a sticker") are minimal. |
| **Emotional quality** | The strongest part: handwritten backs, the torn notebook page, the ticket stub, the pin landing a beat after the photo. Sample content uses real-sounding personal notes, not lorem ipsum. |
| **Faithfulness to the original pinboard** | The Cork surface and push pins match the materiality project directly. The default Sky surface trades the brown cork for the cleaner white-and-blue palette. Photo strips, Polaroids, postcards and stickers are all present. |
| **Effectiveness as remediation** | The memory box, real-size placement and the soft fullness nudge each turn a physical constraint into an interaction, rather than describing the idea in text. "Turn it over" is the clearest *new* affordance that still feels physical. |

Features considered and left out on purpose: free-form drawing, filters, AI layout, templates, an infinite canvas, cloud sync, sharing. Each would make the app look more capable while weakening the argument.

---

## Incomplete or simulated

- **Storage is local only** (IndexedDB in one browser). Clearing site data deletes boards, and boards don't move between devices.
- **Uploaded photos are downscaled** to 1400 px JPEG so boards stay small enough to keep. HEIC (iPhone default) only works in browsers that can decode it, which is Safari. Elsewhere, export as JPEG first.
- **Export** renders the board at 2× (about 2980 × 2020 px) with `html-to-image`. The turned-over backs of photos aren't included, only the board as it hangs.
- **No multi-select, group or lock.** No keyboard resize or rotate.
- **Touch** uses pointer events and works for drag/resize/rotate, but the layout is designed for laptop/desktop (≥ 1024 px). Below that, the editor is usable but cramped. The shelf and viewer are responsive.
- **Fullness** is an estimate (total object area, ignoring overlap). It's meant as a feeling, not a measurement.
- **Sample content** uses photos from the portfolio project. Notes and captions are placeholders to rewrite.
- **Sticker cut-outs** run on-device with `@imgly/background-removal` (an ONNX segmentation model). Your photo never leaves the browser, but the model files (about 40 MB) are downloaded from IMG.LY's CDN the first time and then cached. Offline, it falls back to a simple "flood-fill from the edges" cut-out that works best on plain backgrounds. Separate objects become separate stickers (up to 6 per photo). Objects that touch each other come out as one sticker. The library is AGPL-licensed, which is fine for this class prototype but would matter for a commercial product.
- **Your stickers** are shared across all boards and stored in this browser only. "Restore sample boards" in the shelf footer brings them back if they're deleted.
- **P2 features** (collaboration, sharing, discovery, accounts, cloud) are intentionally not built.

## Code map

```
src/
  types.ts            board + object model (photo, strip, sticker, note, tape)
  geometry.ts         real-world sizes (40 px = 1 in), bounds, fullness
  catalog.ts          stickers, tape, pin colours, surfaces
  textures.ts         generated cork/linen/kraft/felt/paper tiles
  seed.ts             the three sample boards
  store.ts            IndexedDB persistence, photo downscaling
  exportBoard.ts      PNG export
  components/
    BoardSurface.tsx  framed board, shared by shelf, editor, viewer, export
    ElementView.tsx   how each object looks: fronts, backs, pins, tape, corners
  editor/
    useHistory.ts     undo/redo with gesture grouping
    MemoryBox.tsx     the left panel
    SelectionToolbar.tsx
  screens/
    Shelf.tsx  Editor.tsx  Viewer.tsx
```

Stack: React 18, TypeScript, Vite. Drag, resize and rotate use plain pointer events (no canvas library), so every object is real DOM that can be styled like paper.
