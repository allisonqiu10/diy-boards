const PATHS: Record<string, string> = {
  back: 'M15 5l-7 7 7 7',
  undo: 'M9 14L4 9l5-5M4 9h10a6 6 0 010 12h-3',
  redo: 'M15 14l5-5-5-5M20 9H10a6 6 0 000 12h3',
  plus: 'M12 5v14M5 12h14',
  upload: 'M12 16V4M7 9l5-5 5 5M5 20h14',
  trash: 'M5 7h14M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
  front: 'M8 8h11v11H8zM5 16V5h11',
  backward: 'M5 5h11v11H5zM8 19h11V8',
  flip: 'M12 3v18M4 7l5 5-5 5zM20 7l-5 5 5 5z',
  eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 15a3 3 0 100-6 3 3 0 000 6z',
  download: 'M12 4v12M7 11l5 5 5-5M5 20h14',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  x: 'M6 6l12 12M18 6L6 18',
  pen: 'M4 20l4-1 11-11-3-3L5 16l-1 4zM14 6l3 3',
  copy: 'M9 9h11v11H9zM5 15V4h11',
  box: 'M3 8l9-4 9 4v9l-9 4-9-4V8zM3 8l9 4 9-4M12 12v9',
  sticker: 'M20 12a8 8 0 11-8-8h8v8zM20 12h-5a3 3 0 01-3-3V4',
  note: 'M5 4h14v11l-5 5H5zM14 20v-5h5',
  strip: 'M8 3h8v18H8zM8 8h8M8 13h8M8 18h8',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
  smaller: 'M5 12h14',
  left: 'M5 12a7 7 0 112.05 4.95M5 8v4h4',
  right: 'M19 12a7 7 0 10-2.05 4.95M19 8v4h-4',
  text: 'M5 7V5h14v2M12 5v14M9 19h6',
  up: 'M5 15l7-7 7 7',
  down: 'M5 9l7 7 7-7',
  edit: 'M4 20l4-1 11-11-3-3L5 16l-1 4z',
};

export function Icon({ name, size = 18 }: { name: string; size?: number }) {
  return (
    <svg className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={name === 'more' ? 2.8 : 1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={PATHS[name]} />
    </svg>
  );
}
