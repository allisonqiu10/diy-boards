import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { DragEvent, PointerEvent as RPointerEvent } from 'react';
import type { Attach, Board, BoxPhoto, El, NotePaper, PhotoFormat, Surface, UserSticker } from '../types';
import { BOARD_H, BOARD_W, FRAME, MAX_SCALE, MIN_SCALE, baseSize, bounds, clamp, fullness, fullnessWords, inchLabel, jitter, normRot, uid } from '../geometry';
import { DEFAULT_ATTACH, PIN_COLORS, STICKY_TINTS, SURFACES, hanger } from '../catalog';
import { deleteSticker, getBoard, listStickers, readPhoto, saveBoard, saveSticker } from '../store';
import { cutStickers } from '../stickerize';
import type { StickerStatus } from '../stickerize';
import { BoardSurface, useFitScale } from '../components/BoardSurface';
import type { Editing } from '../components/ElementView';
import { Icon } from '../components/Icon';
import { SURFACE_BASE, texture } from '../textures';
import { exportBoard } from '../exportBoard';
import { useHistory } from '../editor/useHistory';
import { DRAG_MIME, MemoryBox } from '../editor/MemoryBox';
import type { DragPayload, FrameKind, Tab } from '../editor/MemoryBox';
import { SelectionToolbar } from '../editor/SelectionToolbar';
import { TextSheet } from '../editor/TextSheet';
import { DescribeDialog } from '../editor/DescribeDialog';
import { StripPrinter } from '../editor/StripPrinter';
import type { PrintTarget } from '../editor/StripPrinter';
import { Menu } from '../components/Menu';
import { altFor } from '../alt';
import { COMPACT, useMedia, useScreen } from '../hooks';
import { Missing } from './Missing';
import { go } from '../App';

interface Doc {
  elements: El[];
  surface: Surface;
}
interface Meta {
  title: string;
  date: string;
  box: BoxPhoto[];
  createdAt: number;
}
type Gesture = {
  mode: 'drag' | 'resize' | 'rotate';
  id: string;
  pointer: number;
  sx: number;
  sy: number;
  el0: El;
  moved: boolean;
  d0: number;
  a0: number;
};
type SaveState = 'saved' | 'saving' | 'error';
interface Toast {
  msg: string;
  action?: { label: string; fn: () => void };
}

const NOT_PHOTOS = 'Those files aren’t photos this browser can read. Try a JPEG or PNG.';
const NOTE_TEXT: Record<NotePaper, string> = { index: '', sticky: '', torn: '', ticket: '' };
const pinColor = () => PIN_COLORS[Math.floor(Math.random() * PIN_COLORS.length)];
const deg = (r: number) => (r * 180) / Math.PI;
const isTyping = (t: EventTarget | null) => t instanceof HTMLElement && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable);

export function Editor({ id }: { id: string }) {
  const [meta, setMeta] = useState<Meta | null>(null);
  const [missing, setMissing] = useState<'board' | 'error' | null>(null);
  const compact = useMedia(COMPACT);
  /** small screens: is the memory box drawer open? */
  const [drawer, setDrawer] = useState(false);
  const [adding, setAdding] = useState(false);
  const [describing, setDescribing] = useState<string | null>(null);
  /** read out by screen readers, not shown */
  const [said, setSaid] = useState('');
  const hist = useHistory<Doc>({ elements: [], surface: 'cork' });
  const doc = hist.present;

  const [selected, setSelected] = useState<string | null>(null);
  const [flipped, setFlipped] = useState<string | null>(null);
  const [editing, setEditing] = useState<{ id: string; field: Exclude<Editing, null> } | null>(null);
  const [lifted, setLifted] = useState<string | null>(null);
  const [fresh, setFresh] = useState<string | null>(null);
  const [gestureMode, setGestureMode] = useState<Gesture['mode'] | null>(null);
  const [tab, setTab] = useState<Tab>('photos');
  const [save, setSave] = useState<{ state: SaveState; at: number }>({ state: 'saved', at: Date.now() });
  const [toast, setToast] = useState<Toast | null>(null);
  const [surfaceMenu, setSurfaceMenu] = useState(false);
  const [dropHint, setDropHint] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [stickers, setStickers] = useState<UserSticker[]>([]);
  const [stickerJob, setStickerJob] = useState<StickerStatus | null>(null);
  const [printing, setPrinting] = useState<{ el: El; srcs: string[]; target: PrintTarget } | null>(null);

  const surfaceRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const gesture = useRef<Gesture | null>(null);
  const holderRef = useRef<HTMLDivElement>(null);
  const nudging = useRef(false);
  const textBefore = useRef<Doc | null>(null);
  const skipSave = useRef(true);
  const dirty = useRef(false);
  const seen = useRef(0); // updatedAt of the version on screen
  const flipTimer = useRef<number>();
  const metaRef = useRef(meta);
  metaRef.current = meta;
  const { box: fitBox, scale } = useFitScale(compact ? 10 : 28);

  /* ---------- load & save ---------- */

  useEffect(() => {
    listStickers().then(setStickers).catch(() => {}); // the board still works without them
  }, []);

  const show = (b: Board) => {
    skipSave.current = true;
    seen.current = b.updatedAt;
    setMeta({ title: b.title, date: b.date, box: b.box, createdAt: b.createdAt });
    hist.reset({ elements: b.elements, surface: b.surface });
  };

  useEffect(() => {
    getBoard(id).then((b) => {
      if (!b) return setMissing('board');
      show(b);
      setDrawer(b.elements.length === 0); // a new board starts with the box open
    }).catch(() => setMissing('error'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // The same board can be open in two tabs. Coming back to this one picks up what changed in the
  // other, so an old copy never saves over newer work.
  useEffect(() => {
    const onReturn = () => {
      if (document.visibilityState !== 'visible' || dirty.current || !metaRef.current) return;
      getBoard(id).then((b) => {
        if (dirty.current || gesture.current) return;
        if (!b) return setMissing('board');
        if (b.updatedAt <= seen.current) return;
        setSelected(null);
        setFlipped(null);
        setEditing(null);
        show(b);
      }).catch(() => {}); // keep what's on screen
    };
    window.addEventListener('focus', onReturn);
    document.addEventListener('visibilitychange', onReturn);
    return () => {
      window.removeEventListener('focus', onReturn);
      document.removeEventListener('visibilitychange', onReturn);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
  useScreen(meta ? `Editing ${meta.title || 'Untitled board'}` : null);

  const getDoc = hist.get;
  /** Saves straight away. Resolves to whether it worked. */
  const saveNow = useCallback(async () => {
    const m = metaRef.current;
    if (!m) return true;
    const d = getDoc();
    dirty.current = false;
    setSave((s) => ({ ...s, state: 'saving' }));
    try {
      const b: Board = { id, title: m.title.trim() || 'Untitled board', date: m.date, box: m.box, createdAt: m.createdAt, elements: d.elements, surface: d.surface, updatedAt: Date.now() };
      await saveBoard(b);
      seen.current = b.updatedAt;
      setSave({ state: 'saved', at: Date.now() });
      return true;
    } catch {
      dirty.current = true;
      setSave((s) => ({ ...s, state: 'error' }));
      return false;
    }
  }, [getDoc, id]);

  useEffect(() => {
    if (!meta) return;
    if (skipSave.current) {
      skipSave.current = false;
      return;
    }
    dirty.current = true;
    setSave((s) => ({ ...s, state: 'saving' }));
    const t = setTimeout(saveNow, 450);
    return () => clearTimeout(t);
  }, [doc, meta, saveNow]);

  // Never drop the last few keystrokes: flush a pending save when the editor
  // unmounts (browser back/forward), the tab is hidden, or the page is closed.
  useEffect(() => {
    const flush = () => {
      if (dirty.current) saveNow();
    };
    const onHide = () => document.visibilityState === 'hidden' && flush();
    window.addEventListener('pagehide', flush);
    document.addEventListener('visibilitychange', onHide);
    return () => {
      window.removeEventListener('pagehide', flush);
      document.removeEventListener('visibilitychange', onHide);
      flush();
    };
  }, [saveNow]);

  const notify = useCallback((t: Toast) => setToast(t), []);
  const [holdToast, setHoldToast] = useState(false);
  useEffect(() => {
    if (!toast || holdToast) return;
    const t = setTimeout(() => setToast(null), toast.action ? 8000 : 4000);
    return () => clearTimeout(t);
  }, [toast, holdToast]);
  const saveAndTell = useCallback(
    () => saveNow().then((ok) => notify({ msg: ok ? 'Board saved' : 'Still couldn’t save. Try removing a few photos from the memory box.' })),
    [saveNow, notify],
  );

  const saveFailed = save.state === 'error';
  useEffect(() => {
    if (saveFailed) notify({ msg: 'Couldn’t save. This browser’s storage may be full, so try removing a few photos.' });
  }, [saveFailed, notify]);

  /* ---------- element helpers ---------- */

  const els = doc.elements;
  const sel = els.find((e) => e.id === selected) ?? null;

  const patchEl = useCallback(
    (eid: string, patch: Partial<El>, mode: 'push' | 'live' = 'push') => {
      const d = hist.get();
      const next = { ...d, elements: d.elements.map((e) => (e.id === eid ? ({ ...e, ...patch } as El) : e)) };
      (mode === 'push' ? hist.push : hist.live)(next);
    },
    [hist],
  );

  const place = useCallback(
    (el: El, quiet = false) => {
      const d = hist.get();
      hist.push({ ...d, elements: [...d.elements, el] });
      setSelected(el.id);
      setSaid('Added to the board');
      if (quiet) return; // it already arrived with its own animation
      setFresh(el.id);
      setTimeout(() => setFresh((f) => (f === el.id ? null : f)), 700);
    },
    [hist],
  );

  /** Where a new object lands: the drop point, or the emptiest of a few spots near the middle. */
  const spot = (at?: { x: number; y: number }) => {
    let x = at?.x ?? BOARD_W / 2;
    let y = at?.y ?? BOARD_H / 2;
    if (!at) {
      const others = hist.get().elements.map(bounds);
      let best = Infinity;
      for (let i = 0; i < 24; i++) {
        const cx = BOARD_W / 2 + jitter(BOARD_W * 0.32);
        const cy = BOARD_H / 2 + jitter(BOARD_H * 0.28);
        const box = { left: cx - 90, right: cx + 90, top: cy - 110, bottom: cy + 110 };
        const overlap = others.reduce((sum, o) => {
          const w = Math.min(box.right, o.right) - Math.max(box.left, o.left);
          const h = Math.min(box.bottom, o.bottom) - Math.max(box.top, o.top);
          return sum + (w > 0 && h > 0 ? w * h : 0);
        }, 0) + Math.hypot(cx - BOARD_W / 2, cy - BOARD_H / 2) * 2; // prefer the middle a little
        if (overlap < best) {
          best = overlap;
          x = cx;
          y = cy;
        }
      }
    }
    return { x: clamp(x, 60, BOARD_W - 60), y: clamp(y, 60, BOARD_H - 60), rot: jitter(4), scale: 1 };
  };

  const addPhoto = (p: BoxPhoto, at?: { x: number; y: number }, fmt: PhotoFormat = 'print') =>
    place({ id: uid(), type: 'photo', format: fmt, src: p.src, aspect: p.aspect, alt: p.alt, attach: DEFAULT_ATTACH[fmt], pinColor: pinColor(), ...spot(at) });
  /** Strips built in the memory box come out of a photo booth before landing on the board. */
  const printStrip = (ps: BoxPhoto[]) => {
    const srcs = ps.map((p) => p.src);
    const el: El = { id: uid(), type: 'strip', srcs, attach: 'pin', pinColor: pinColor(), ...spot() };
    const sr = surfaceRef.current?.getBoundingClientRect();
    const st = stageRef.current?.getBoundingClientRect();
    if (!sr || !st || printing) return place(el);
    const k = sr.width / BOARD_W;
    setSelected(null);
    setDrawer(false);
    setPrinting({
      el,
      srcs,
      target: { cx: sr.left - st.left + el.x * k, cy: sr.top - st.top + el.y * k, width: baseSize(el).w * k * el.scale, rot: el.rot },
    });
  };
  /** An empty frame, waiting for photos to be dropped in. */
  const addFrame = (f: FrameKind, at?: { x: number; y: number }) => {
    if (f === 'strip') place({ id: uid(), type: 'strip', srcs: ['', '', ''], attach: 'pin', pinColor: pinColor(), ...spot(at) });
    else place({ id: uid(), type: 'photo', format: f, src: '', aspect: f === 'postcard' ? 1.5 : 0.75, attach: DEFAULT_ATTACH[f], pinColor: pinColor(), ...spot(at) });
    setTab('photos');
  };
  const addSticker = (s: UserSticker, at?: { x: number; y: number }) => {
    const longest = 3.2 * 40; // a sticker is about 3 in across its longest side
    place({ id: uid(), type: 'sticker', src: s.src, aspect: s.aspect, bw: s.aspect >= 1 ? longest : longest * s.aspect, label: 'Sticker', ...spot(at), rot: jitter(8) });
  };
  const addNote = (paper: NotePaper, at?: { x: number; y: number }) => {
    const nid = uid();
    place({
      id: nid, type: 'note', paper, font: paper === 'ticket' ? 'type' : 'pen', text: NOTE_TEXT[paper],
      attach: paper === 'sticky' || paper === 'ticket' ? 'none' : 'pin', pinColor: pinColor(),
      tint: paper === 'sticky' ? STICKY_TINTS[Math.floor(Math.random() * STICKY_TINTS.length)] : undefined, ...spot(at),
    });
    setTimeout(() => startEditing(nid, 'text'), 30);
  };

  /** First empty slot of a frame, if it has one. */
  const emptySlot = (el: El | null | undefined): number => {
    if (!el) return -1;
    if (el.type === 'photo') return el.src ? -1 : 0;
    if (el.type === 'strip') return el.srcs.indexOf('');
    return -1;
  };
  const fillSlot = (eid: string, slot: number, p: BoxPhoto) => {
    const el = hist.get().elements.find((x) => x.id === eid);
    if (!el) return;
    if (el.type === 'photo') patchEl(eid, { src: p.src, aspect: p.aspect, alt: p.alt } as Partial<El>);
    else if (el.type === 'strip') patchEl(eid, { srcs: el.srcs.map((s, i) => (i === slot ? p.src : s)) } as Partial<El>);
    setSelected(eid);
  };
  const hang = (eid: string, a: Attach) => {
    patchEl(eid, { attach: a } as Partial<El>);
    setSelected(eid);
  };

  const makeStickers = async (files: FileList | File[]) => {
    const list = Array.from(files).filter((f) => f.type.startsWith('image/'));
    if (stickerJob) return;
    if (!list.length) return notify({ msg: NOT_PHOTOS });
    let made = 0;
    let fallback = false;
    for (const f of list) {
      try {
        const { stickers: cut, usedModel } = await cutStickers(f, setStickerJob);
        fallback ||= !usedModel;
        for (const c of cut) {
          const st: UserSticker = { id: uid(), src: c.src, aspect: c.aspect, createdAt: Date.now() + made };
          await saveSticker(st);
          setStickers((all) => [st, ...all]);
          made++;
        }
      } catch {
        notify({ msg: `Couldn’t make a sticker from ${f.name}` });
      }
    }
    setStickerJob(null);
    if (made) notify({ msg: `Made ${made} sticker${made === 1 ? '' : 's'}${fallback ? ' with a simple cut-out, which works best on a plain background' : ''}` });
    else notify({ msg: 'Couldn’t find anything to cut out. Try a photo with a clear subject.' });
  };
  const removeSticker = (sid: string) => {
    const st = stickers.find((x) => x.id === sid);
    setStickers((all) => all.filter((x) => x.id !== sid));
    deleteSticker(sid);
    if (st)
      notify({
        msg: 'Sticker deleted',
        action: { label: 'Undo', fn: () => { saveSticker(st); setStickers((all) => [st, ...all].sort((a, b) => b.createdAt - a.createdAt)); } },
      });
  };

  const remove = useCallback(
    (eid: string) => {
      const d = hist.get();
      hist.push({ ...d, elements: d.elements.filter((e) => e.id !== eid) });
      setSelected(null);
      setEditing(null);
      setSaid('Removed from the board');
      // its button is gone, so keep keyboard focus on the board
      holderRef.current?.focus({ preventScroll: true });
    },
    [hist],
  );

  const reorder = useCallback(
    (eid: string, where: 'front' | 'back') => {
      const d = hist.get();
      const el = d.elements.find((e) => e.id === eid);
      if (!el) return;
      const rest = d.elements.filter((e) => e.id !== eid);
      hist.push({ ...d, elements: where === 'front' ? [...rest, el] : [el, ...rest] });
      setSaid(where === 'front' ? 'Brought to the front' : 'Sent to the back');
    },
    [hist],
  );

  const duplicate = useCallback(
    (eid: string) => {
      const el = hist.get().elements.find((e) => e.id === eid);
      if (el) place({ ...el, id: uid(), x: clamp(el.x + 30, 0, BOARD_W), y: clamp(el.y + 30, 0, BOARD_H), rot: el.rot + jitter(3) });
    },
    [hist, place],
  );

  /** The button and keyboard versions of dragging a corner or the rotate handle. */
  const resizeBy = useCallback(
    (eid: string, dir: 1 | -1) => {
      const el = hist.get().elements.find((e) => e.id === eid);
      if (!el) return;
      const scale = clamp(Math.round((el.scale + dir * 0.1) * 10) / 10, MIN_SCALE, MAX_SCALE);
      patchEl(eid, { scale });
      setSaid(`${inchLabel({ ...el, scale })}${scale === 1 ? ', actual size' : ''}`);
    },
    [hist, patchEl],
  );
  const rotateBy = useCallback(
    (eid: string, dir: 1 | -1) => {
      const el = hist.get().elements.find((e) => e.id === eid);
      if (!el) return;
      const rot = normRot(Math.round(el.rot / 5) * 5 + dir * 5);
      patchEl(eid, { rot });
      setSaid(`Rotated to ${rot} degrees`);
    },
    [hist, patchEl],
  );

  /* ---------- text editing ---------- */

  const focusObject = (eid: string | null) => holderRef.current?.querySelector<HTMLElement>(`.el[data-id="${eid}"]`)?.focus({ preventScroll: true });
  const focusToolbar = () => {
    const b = stageRef.current?.querySelector<HTMLElement>('.seltool button[tabindex="0"]');
    b?.focus();
    return !!b;
  };

  const startEditing = (eid: string, field: Exclude<Editing, null>) => {
    if (!textBefore.current) textBefore.current = hist.get();
    setSelected(eid);
    setDrawer(false);
    setEditing({ id: eid, field });
  };
  const finishEditing = useCallback(() => {
    if (textBefore.current) hist.commit(textBefore.current);
    textBefore.current = null;
    setEditing(null);
  }, [hist]);

  /** Done via the keyboard or the Done button: put focus back on the object. */
  const doneWriting = () => {
    const eid = editing?.id ?? null;
    finishEditing();
    setTimeout(() => focusObject(eid));
  };

  const toggleFlip = (eid: string) => {
    clearTimeout(flipTimer.current);
    finishEditing();
    if (flipped === eid) {
      setFlipped(null);
    } else {
      setFlipped(eid);
      flipTimer.current = window.setTimeout(() => startEditing(eid, 'back'), 380);
    }
  };

  // put a turned-over photo back when you move on to something else
  useEffect(() => {
    if (flipped && flipped !== selected) setFlipped(null);
  }, [selected, flipped]);

  /* ---------- pointer gestures ---------- */

  const toBoard = (cx: number, cy: number) => {
    const r = surfaceRef.current!.getBoundingClientRect();
    const k = r.width / BOARD_W;
    return { x: (cx - r.left) / k, y: (cy - r.top) / k };
  };

  const onMove = useCallback(
    (e: PointerEvent) => {
      const g = gesture.current;
      if (!g || e.pointerId !== g.pointer) return;
      const p = toBoard(e.clientX, e.clientY);
      const el = g.el0;
      if (g.mode === 'drag') {
        const dx = p.x - g.sx;
        const dy = p.y - g.sy;
        if (!g.moved && Math.hypot(dx, dy) < 3) return;
        if (!g.moved) {
          g.moved = true;
          setLifted(g.id);
          setGestureMode('drag');
        }
        patchEl(g.id, { x: clamp(el.x + dx, 0, BOARD_W), y: clamp(el.y + dy, 0, BOARD_H) }, 'live');
      } else if (g.mode === 'resize') {
        const d = Math.hypot(p.x - el.x, p.y - el.y);
        let s = clamp((el.scale * d) / Math.max(1, g.d0), MIN_SCALE, MAX_SCALE);
        if (Math.abs(s - 1) < 0.045) s = 1; // settle at real size
        patchEl(g.id, { scale: Math.round(s * 1000) / 1000 }, 'live');
      } else {
        const a = deg(Math.atan2(p.y - el.y, p.x - el.x));
        let r = el.rot + (a - g.a0);
        r = normRot(r);
        if (e.shiftKey) r = Math.round(r / 15) * 15;
        else for (const snap of [-180, -90, 0, 90, 180]) if (Math.abs(r - snap) < 3) r = snap;
        patchEl(g.id, { rot: Math.round(r * 10) / 10 }, 'live');
      }
    },
    [patchEl],
  );

  const onUp = useCallback((e: PointerEvent) => {
    if (gesture.current && e.pointerId !== gesture.current.pointer) return; // a second finger
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onUp);
    gesture.current = null;
    setLifted(null);
    setGestureMode(null);
    hist.end();
  }, [hist, onMove]);

  const onPointerDown = (e: RPointerEvent) => {
    if (e.button !== 0 || gesture.current) return;
    setDrawer(false);
    const t = e.target as HTMLElement;
    const handle = t.closest('[data-handle]')?.getAttribute('data-handle') as 'resize' | 'rotate' | undefined;
    const node = t.closest('[data-id]');
    const p = toBoard(e.clientX, e.clientY);
    let target: El | undefined;
    let mode: Gesture['mode'] = 'drag';
    if (handle && sel) {
      target = sel;
      mode = handle;
    } else if (node) {
      target = els.find((x) => x.id === node.getAttribute('data-id'));
    }
    if (editing && (!target || target.id !== editing.id || mode !== 'drag')) finishEditing();
    if (!target) {
      (document.activeElement as HTMLElement | null)?.blur?.();
      setSelected(null);
      return;
    }
    e.preventDefault();
    focusObject(target.id); // arrow keys and shortcuts now act on it
    setSelected(target.id);
    if (mode !== 'drag') setGestureMode(mode);
    gesture.current = {
      mode,
      id: target.id,
      pointer: e.pointerId,
      sx: p.x,
      sy: p.y,
      el0: target,
      moved: false,
      d0: Math.hypot(p.x - target.x, p.y - target.y),
      a0: deg(Math.atan2(p.y - target.y, p.x - target.x)),
    };
    hist.begin();
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  /** Write on whatever this object has room for: its text, its caption, or its back. */
  const write = (el: El) => {
    if (flipped === el.id) return startEditing(el.id, 'back');
    if (el.type === 'note') return startEditing(el.id, 'text');
    if ((el.type === 'photo' && el.format === 'polaroid') || el.type === 'strip') return startEditing(el.id, 'caption');
    if (el.type === 'photo') return toggleFlip(el.id);
  };

  const onDoubleClick = (e: React.MouseEvent) => {
    const node = (e.target as HTMLElement).closest('[data-id]');
    const el = node && els.find((x) => x.id === node.getAttribute('data-id'));
    if (el) write(el);
  };

  /* ---------- uploads & drops ---------- */

  const upload = async (files: FileList | File[], at?: { x: number; y: number }) => {
    const list = Array.from(files).filter((f) => f.type.startsWith('image/'));
    if (!list.length) return notify({ msg: NOT_PHOTOS });
    const added: BoxPhoto[] = [];
    setAdding(true);
    for (const f of list) {
      try {
        const { src, aspect } = await readPhoto(f);
        added.push({ id: uid(), src, aspect, name: f.name });
      } catch {
        notify({ msg: `Couldn’t read ${f.name}. Try a JPEG or PNG.` });
      }
    }
    setAdding(false);
    if (!added.length) return;
    setMeta((m) => (m ? { ...m, box: [...m.box, ...added] } : m));
    if (at) added.forEach((p, i) => addPhoto(p, { x: at.x + i * 28, y: at.y + i * 22 }));
    notify({ msg: at ? `Pinned ${added.length === 1 ? 'your photo' : `${added.length} photos`}. ${added.length === 1 ? 'It’s' : 'They’re'} in your memory box too.` : `${added.length} photo${added.length === 1 ? '' : 's'} added to your memory box` });
  };

  const removeFromBox = (pid: string) => {
    const m = metaRef.current;
    if (!m) return;
    const idx = m.box.findIndex((b) => b.id === pid);
    const item = m.box[idx];
    setMeta({ ...m, box: m.box.filter((b) => b.id !== pid) });
    notify({
      msg: 'Taken out of the box',
      action: { label: 'Undo', fn: () => setMeta((mm) => (mm ? { ...mm, box: [...mm.box.slice(0, idx), item, ...mm.box.slice(idx)] } : mm)) },
    });
  };

  const onDragOver = (e: DragEvent) => {
    if (e.dataTransfer.types.includes(DRAG_MIME) || e.dataTransfer.types.includes('Files')) {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'copy';
      setDropHint(true);
    }
  };
  /** The object (and photo slot) under the cursor, if any. */
  const hitTest = (cx: number, cy: number) => {
    for (const n of document.elementsFromPoint(cx, cy)) {
      const node = (n as HTMLElement).closest?.('[data-id]');
      if (!node) continue;
      const slotNode = (n as HTMLElement).closest('[data-slot]');
      return { id: node.getAttribute('data-id')!, slot: slotNode ? Number(slotNode.getAttribute('data-slot')) : -1 };
    }
    return null;
  };

  const onDrop = (e: DragEvent) => {
    setDropHint(false);
    const at = toBoard(e.clientX, e.clientY);
    if (e.dataTransfer.files.length) {
      e.preventDefault();
      return upload(e.dataTransfer.files, at);
    }
    const raw = e.dataTransfer.getData(DRAG_MIME);
    if (!raw) return;
    e.preventDefault();
    const d = JSON.parse(raw) as DragPayload;
    const hit = hitTest(e.clientX, e.clientY);
    const hitEl = hit ? els.find((x) => x.id === hit.id) : undefined;
    if (d.kind === 'photo') {
      const p = meta?.box.find((b) => b.id === d.id);
      if (!p) return;
      // dropped into an empty frame: fill it instead of pinning a new print
      if (hitEl && hit) {
        const slot = hit.slot >= 0 && hitEl.type === 'strip' && !hitEl.srcs[hit.slot] ? hit.slot : emptySlot(hitEl);
        if (slot >= 0) return fillSlot(hitEl.id, slot, p);
      }
      addPhoto(p, at);
    } else if (d.kind === 'sticker') {
      const st = stickers.find((x) => x.id === d.id);
      if (st) addSticker(st, at);
    } else if (d.kind === 'note') addNote(d.paper, at);
    else if (d.kind === 'frame') addFrame(d.frame, at);
    else if (d.kind === 'hanger') {
      if (hitEl && 'attach' in hitEl) hang(hitEl.id, d.attach);
      else notify({ msg: `Drop the ${hanger(d.attach).label.toLowerCase()} onto a photo or note to hang it` });
    }
  };

  /* ---------- keyboard ---------- */

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === 's') {
        e.preventDefault();
        saveAndTell();
        return;
      }
      if (isTyping(e.target)) return;
      if (mod && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        e.shiftKey ? hist.redo() : hist.undo();
        return;
      }
      if (mod && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        hist.redo();
        return;
      }
      // single-key shortcuts only apply while you're on the board, not on a button or tab
      const at = document.activeElement;
      if (!selected || (at && at !== document.body && !holderRef.current?.contains(at))) return;
      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        remove(selected);
      } else if (e.key === 'Escape') {
        setSelected(null);
      } else if (mod && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        duplicate(selected);
      } else if (e.key === ']') reorder(selected, 'front');
      else if (e.key === '[') reorder(selected, 'back');
      else if (!mod && (e.key === '+' || e.key === '=')) resizeBy(selected, 1);
      else if (!mod && (e.key === '-' || e.key === '_')) resizeBy(selected, -1);
      else if (!mod && (e.key === '.' || e.key === '>')) rotateBy(selected, 1);
      else if (!mod && (e.key === ',' || e.key === '<')) rotateBy(selected, -1);
      else if (e.key === 'Enter') {
        const el = hist.get().elements.find((x) => x.id === selected);
        if (!el) return;
        e.preventDefault();
        write(el);
      } else if (e.key.startsWith('Arrow') && !mod && !e.altKey) {
        e.preventDefault();
        const el = hist.get().elements.find((x) => x.id === selected);
        if (!el) return;
        const n = e.shiftKey ? 12 : 2;
        const dx = e.key === 'ArrowLeft' ? -n : e.key === 'ArrowRight' ? n : 0;
        const dy = e.key === 'ArrowUp' ? -n : e.key === 'ArrowDown' ? n : 0;
        // holding an arrow key is one undo step, like a drag
        if (!nudging.current) {
          nudging.current = true;
          hist.begin();
        }
        patchEl(el.id, { x: clamp(el.x + dx, 0, BOARD_W), y: clamp(el.y + dy, 0, BOARD_H) }, 'live');
      }
    };
    const endNudge = () => {
      if (!nudging.current) return;
      nudging.current = false;
      hist.end();
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', endNudge);
    window.addEventListener('blur', endNudge);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('keyup', endNudge);
      window.removeEventListener('blur', endNudge);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected, flipped, hist, remove, duplicate, reorder, patchEl, resizeBy, rotateBy, saveAndTell]);

  /* ---------- toolbar placement ---------- */

  const [tb, setTb] = useState<{ left: number; top: number; below: boolean } | null>(null);
  useLayoutEffect(() => {
    if (!sel || !surfaceRef.current || !stageRef.current) return setTb(null);
    const sr = surfaceRef.current.getBoundingClientRect();
    const st = stageRef.current.getBoundingClientRect();
    const k = sr.width / BOARD_W;
    const b = bounds(sel);
    const cx = sr.left - st.left + (b.left + b.w / 2) * k;
    const above = sr.top - st.top + b.top * k - 54; // clear of the rotate handle
    const below = above < 70;
    setTb({
      left: cx,
      top: below ? sr.top - st.top + b.bottom * k + (b.top * k < 44 - FRAME * k ? 54 : 14) : above, // 54 if the rotate handle hangs below
      below,
    });
  }, [sel, scale, flipped]);

  /* ---------- derived ---------- */

  const used = useMemo(() => new Set(els.flatMap((e) => (e.type === 'photo' ? [e.src] : e.type === 'strip' ? e.srcs : []))), [els]);
  const full = fullness(els);

  if (missing) return <Missing kind={missing} />;
  if (!meta) return <p className="loading" role="status">Taking the board down from the wall…</p>;

  const leave = async (to: () => void) => {
    finishEditing();
    if (await saveNow()) return to();
    notify({ msg: 'Your last changes couldn’t be saved.', action: { label: 'Leave anyway', fn: to } });
  };

  const savedLabel = save.state === 'saving' ? 'Saving…' : save.state === 'error' ? 'Couldn’t save. Try again' : 'Saved';
  const describe = describing ? els.find((e) => e.id === describing) : undefined;
  const editingEl = editing ? els.find((e) => e.id === editing.id) : undefined;

  return (
    <div className="editor">
      <button className="skip" onClick={() => holderRef.current?.focus()}>Skip to the board</button>
      <header className="topbar">
        <h1 className="sr-only" tabIndex={-1}>Editing {meta.title || 'Untitled board'}</h1>
        <div className="topbar-l">
          <button className="btn btn-icon" onClick={() => leave(go.shelf)} aria-label="Back to my boards" title="My boards">
            <Icon name="back" />
          </button>
          <div className="title-block">
            <input className="title-input" value={meta.title} placeholder="Untitled board" onChange={(e) => setMeta({ ...meta, title: e.target.value })} aria-label="Board title" maxLength={60} />
            <input className="date-input" value={meta.date} placeholder="Add a date" onChange={(e) => setMeta({ ...meta, date: e.target.value })} aria-label="Board date" maxLength={40} />
          </div>
        </div>

        <div className="topbar-c">
          <button className="btn btn-icon" onClick={hist.undo} disabled={!hist.canUndo} aria-label="Undo" title="Undo (⌘Z)">
            <Icon name="undo" />
          </button>
          <button className="btn btn-icon" onClick={hist.redo} disabled={!hist.canRedo} aria-label="Redo" title="Redo (⇧⌘Z)">
            <Icon name="redo" />
          </button>
        </div>

        <div className="topbar-r">
          <button className={`save-state is-${save.state}`} onClick={saveAndTell} title="Saved automatically in this browser. Click to save now (⌘S)">
            {save.state === 'saved' ? <Icon name="check" size={15} /> : <span className="save-dot" />}
            <span>
              {savedLabel}
              {save.state === 'saved' && <span className="save-time"> {new Date(save.at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</span>}
            </span>
          </button>
          <div className="menu-wrap">
            <button className="btn btn-ghost" onClick={() => setSurfaceMenu((m) => !m)} aria-haspopup="menu" aria-expanded={surfaceMenu} title="Board surface">
              <span className="surface-dot" style={{ backgroundColor: SURFACE_BASE[doc.surface], backgroundImage: `url(${texture(doc.surface)})` }} />
              <span className="sr-only">Board surface: </span>
              <span className="btn-label">{SURFACES.find((s) => s.id === doc.surface)?.label}</span>
            </button>
            {surfaceMenu && (
              <Menu className="menu surface-menu" label="Board surface" onClose={() => setSurfaceMenu(false)}>
                <div className="menu-label" aria-hidden>Board surface</div>
                {SURFACES.map((s) => (
                  <button key={s.id} role="menuitemradio" aria-checked={doc.surface === s.id} className={doc.surface === s.id ? 'is-on' : ''}
                    onClick={(e) => {
                      hist.push({ ...hist.get(), surface: s.id });
                      e.currentTarget.closest('.menu-wrap')?.querySelector('button')?.focus();
                      setSurfaceMenu(false);
                    }}>
                    <span className="surface-dot lg" style={{ backgroundColor: SURFACE_BASE[s.id], backgroundImage: `url(${texture(s.id)})` }} />
                    <span>
                      <strong>{s.label}</strong>
                      <small>{s.note}</small>
                    </span>
                    {doc.surface === s.id && <Icon name="check" size={16} />}
                  </button>
                ))}
              </Menu>
            )}
          </div>
          <button
            className="btn btn-ghost"
            disabled={exporting}
            onClick={async () => {
              setSelected(null);
              finishEditing();
              setExporting(true);
              await new Promise((r) => setTimeout(r, 60));
              try {
                await exportBoard(surfaceRef.current!.parentElement!, meta.title);
                notify({ msg: 'Board saved as an image' });
              } catch {
                notify({ msg: 'This board couldn’t be saved as an image. Check your connection and try again.' });
              }
              setExporting(false);
            }}
          >
            <Icon name="download" size={16} /> <span className="btn-label">{exporting ? 'Exporting…' : 'Save image'}</span>
          </button>
          <button className="btn btn-dark look-back" onClick={() => leave(() => go.view(id))}>
            <Icon name="eye" size={16} /> Look back
          </button>
        </div>
      </header>

      <div className="workspace">
        <MemoryBox
          compact={compact}
          open={drawer}
          setOpen={setDrawer}
          adding={adding}
          box={meta.box}
          used={used}
          tab={tab}
          setTab={setTab}
          onUpload={(f) => upload(f)}
          onRemove={removeFromBox}
          fillTarget={emptySlot(sel) >= 0}
          hangTarget={sel && 'attach' in sel ? sel.attach : null}
          onPhoto={(p) => {
            const slot = emptySlot(sel);
            if (sel && slot >= 0) fillSlot(sel.id, slot, p);
            else addPhoto(p);
          }}
          onStrip={printStrip}
          onFrame={(f) => addFrame(f)}
          stickers={stickers}
          stickerJob={stickerJob}
          onMakeSticker={makeStickers}
          onSticker={(s) => addSticker(s)}
          onRemoveSticker={removeSticker}
          onHanger={(a) => {
            if (sel && 'attach' in sel) hang(sel.id, a);
            else notify({ msg: 'Select a photo or note first, then choose how to hang it' });
          }}
          onNote={(p) => addNote(p)}
        />

        <main className="stage" ref={stageRef} aria-label="Board">
          <p className="sr-only" id="board-keys">
            Tab moves between objects, and from an object to its toolbar. Arrow keys move an object, plus and minus resize it, comma and period rotate it, Enter writes on it, and Delete takes it down.
          </p>
          {printing && (
            <StripPrinter
              srcs={printing.srcs}
              target={printing.target}
              onDone={() => {
                place(printing.el, true);
                setPrinting(null);
              }}
            />
          )}
          <div className="stage-fit" ref={fitBox}>
            <div className="board-holder" ref={holderRef} tabIndex={-1} role="group" aria-label={`${fullnessWords(full, els.length)}, ${els.length} object${els.length === 1 ? '' : 's'}`} aria-describedby="board-keys" style={{ width: (BOARD_W + FRAME * 2) * scale, height: (BOARD_H + FRAME * 2) * scale, ['--k' as string]: scale }}>
              <div
                className={`board-scale ${dropHint ? 'is-drop' : ''}`}
                style={{ transform: `scale(${scale})` }}
                onPointerDown={onPointerDown}
                onDoubleClick={onDoubleClick}
                onDragOver={onDragOver}
                onDragLeave={() => setDropHint(false)}
                onFocus={(e) => {
                  // keyboard users: tabbing onto an object picks it up
                  const fid = (e.target as HTMLElement).dataset?.id;
                  if (fid && fid !== selected) setSelected(fid);
                }}
                onKeyDown={(e) => {
                  // from an object, Tab goes to its toolbar first, then on to the next object
                  const onObject = (e.target as HTMLElement).dataset?.id === selected;
                  if (e.key === 'Tab' && !e.shiftKey && onObject && focusToolbar()) e.preventDefault();
                }}
                onDrop={onDrop}
              >
                <BoardSurface
                  ref={surfaceRef}
                  surface={doc.surface}
                  elements={els}
                  interactive
                  stateFor={(el) => ({
                    flipped: flipped === el.id,
                    editing: editing?.id === el.id && !compact ? editing.field : null,
                    lifted: lifted === el.id,
                    fresh: fresh === el.id,
                    selected: selected === el.id,
                  })}
                  onText={(eid, field, v) => patchEl(eid, { [field]: v } as Partial<El>, 'live')}
                  onDoneEditing={finishEditing}
                  overlay={sel && !exporting ? <SelectionFrame key={sel.id} el={sel} k={scale} rotating={gestureMode === 'rotate'} /> : null}
                >
                  {els.length === 0 && (
                    <div className="board-empty no-export">
                      <div className="board-empty-card">
                        <p className="hand">Empty board</p>
                        <p>Let’s fill it up! Pick a favorite photo from your memory box{compact ? ' below' : ', or drag one right onto the board'} to get started.</p>
                      </div>
                    </div>
                  )}
                </BoardSurface>
              </div>
            </div>
          </div>

          {sel && tb && !gestureMode && !editing && !(compact && drawer) && (
            <SelectionToolbar
              key={sel.id}
              docked={compact}
              el={sel}
              flipped={flipped === sel.id}
              left={tb.left}
              top={tb.top}
              below={tb.below}
              onChange={(patch) => patchEl(sel.id, patch)}
              onFlip={() => toggleFlip(sel.id)}
              onEditText={() => startEditing(sel.id, 'text')}
              onCaption={() => startEditing(sel.id, 'caption')}
              onDescribe={() => setDescribing(sel.id)}
              onResize={(dir) => resizeBy(sel.id, dir)}
              onRotate={(dir) => rotateBy(sel.id, dir)}
              onExit={(to) => {
                if (to === 'object') return focusObject(sel.id), true;
                const next = els[els.findIndex((x) => x.id === sel.id) + 1];
                if (next) focusObject(next.id);
                return !!next;
              }}
              onFront={() => reorder(sel.id, 'front')}
              onBack={() => reorder(sel.id, 'back')}
              onDuplicate={() => duplicate(sel.id)}
              onDelete={() => remove(sel.id)}
            />
          )}
          {compact && editing && editingEl && (
            <TextSheet
              key={editing.id + editing.field}
              label={editing.field === 'back' ? 'Write on the back' : editing.field === 'caption' ? 'Caption' : 'Write on your note'}
              value={(editingEl as Partial<Record<'text' | 'caption' | 'back', string>>)[editing.field] ?? ''}
              multiline={editing.field !== 'caption'}
              onChange={(v) => patchEl(editing.id, { [editing.field]: v } as Partial<El>, 'live')}
              onDone={doneWriting}
            />
          )}
          {sel && tb && (gestureMode === 'resize' || gestureMode === 'rotate') && (
            <div className={`size-badge no-export ${tb.below ? 'is-below' : ''}`} style={{ left: tb.left, top: tb.top }}>
              {gestureMode === 'resize' ? (
                <>
                  {inchLabel(sel)}
                  {sel.scale === 1 && <em> · actual size</em>}
                </>
              ) : (
                <>{Math.round(sel.rot)}°</>
              )}
            </div>
          )}

          <footer className="stage-foot">
            <div className={`fullness ${full >= 0.85 ? 'is-full' : ''}`}>
              <span className="meter" aria-hidden>
                <span style={{ width: `${Math.round(full * 100)}%` }} />
              </span>
              <span>
                <strong>{fullnessWords(full, els.length)}</strong>
                {full >= 0.85 ? '. Is there something you’d take down to make room?' : ` · 36 × 24 in board`}
              </span>
            </div>
            <div className="hints">
              {sel ? (
                sel.type === 'note' ? 'Double-click to write · drag the corners to resize' :
                sel.type === 'photo' && sel.format === 'polaroid' ? 'Double-click to caption · drag the round handle to rotate' :
                sel.type === 'photo' ? 'Double-click to write on the back · drag the corners to resize' :
                'Drag corners to resize · round handle to rotate · Delete to remove'
              ) : (
                'Click anything to pick it up · ⌘Z to undo'
              )}
            </div>
          </footer>
        </main>
      </div>

      {describe && (
        <DescribeDialog
          value={describe.type === 'photo' ? altFor(describe.src, describe.alt) : 'alt' in describe ? describe.alt ?? '' : ''}
          onClose={() => setDescribing(null)}
          onSave={(alt) => {
            patchEl(describe.id, { alt } as Partial<El>);
            // the same photo keeps its description in the memory box, and the next time it's pinned
            if (describe.type === 'photo') setMeta((m) => (m ? { ...m, box: m.box.map((b) => (b.src === describe.src ? { ...b, alt } : b)) } : m));
            setDescribing(null);
            notify({ msg: 'Description saved' });
          }}
        />
      )}

      <p className="sr-only" role="status">{said}</p>
      <div role="status">
      {toast && (
        <div className="toast" onPointerEnter={() => setHoldToast(true)} onPointerLeave={() => setHoldToast(false)} onFocus={() => setHoldToast(true)} onBlur={() => setHoldToast(false)}>
          {toast.msg}
          {toast.action && (
            <button
              onClick={() => {
                const { fn } = toast.action!;
                setToast(null);
                setHoldToast(false);
                fn();
              }}
            >
              {toast.action.label}
            </button>
          )}
        </div>
      )}
      </div>
    </div>
  );
}

function SelectionFrame({ el, k, rotating }: { el: El; k: number; rotating: boolean }) {
  const { w, h } = baseSize(el);
  // if the rotate handle would sit off the top of the board, hang it below; don't swap sides mid-turn
  const below = useRef(false);
  if (!rotating) {
    const reach = (h * el.scale) / 2 + 44 / k;
    const up = Math.cos((el.rot * Math.PI) / 180);
    below.current = el.y - reach * up < -FRAME && el.y + reach * up < BOARD_H + FRAME;
  }
  return (
    <div
      className={`sel no-export ${below.current ? 'rot-below' : ''}`}
      style={{ left: el.x, top: el.y, width: w * el.scale, height: h * el.scale, transform: `translate(-50%, -50%) rotate(${el.rot}deg)` }}
    >
      <div className="sel-rot-line" />
      <div className="h-rot" data-handle="rotate" title="Drag to rotate (hold Shift to snap)" />
      {(['nw', 'ne', 'sw', 'se'] as const).map((c) => (
        <div key={c} className={`h h-${c}`} data-handle="resize" title="Drag to resize" />
      ))}
    </div>
  );
}

