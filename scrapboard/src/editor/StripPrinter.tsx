import { useEffect, useRef } from 'react';

export interface PrintTarget {
  /** centre of where the strip lands, in px relative to the stage */
  cx: number;
  cy: number;
  /** on-screen width of the strip once it's on the board */
  width: number;
  rot: number;
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * A photo-booth moment for new strips: the flash goes off, the strip feeds out of
 * the slot in little stutters while each frame develops, then it's carried over
 * and set down on the board where it will live.
 */
export function StripPrinter({ srcs, target, onDone }: { srcs: string[]; target: PrintTarget; onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const feed = useRef<HTMLDivElement>(null);
  const slot = useRef<HTMLDivElement>(null);
  const flash = useRef<HTMLDivElement>(null);
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    let live = true;
    const finish = () => live && done.current();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finish();
      return;
    }
    (async () => {
      const s = strip.current!, f = feed.current!, sl = slot.current!, fl = flash.current!, r = root.current!;
      fl.animate([{ opacity: 0 }, { opacity: 0.9, offset: 0.2 }, { opacity: 0 }], { duration: 520, easing: 'ease-out' });
      await wait(380);

      // feed out of the slot like a booth printer: push, pause, push, pause…
      const steps = 7;
      const frames: Keyframe[] = [];
      for (let i = 0; i <= steps; i++) {
        const y = -100 + (100 * i) / steps;
        frames.push({ transform: `translateY(${y}%)`, offset: (i / steps) * 0.98 });
        if (i < steps) frames.push({ transform: `translateY(${y}%)`, offset: ((i + 0.45) / steps) * 0.98 });
      }
      frames.push({ transform: 'translateY(0%)', offset: 1 });
      await s.animate(frames, { duration: 2100, easing: 'linear', fill: 'forwards' }).finished;
      if (!live) return;
      await wait(500);

      // lift it out and set it on the board
      sl.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, fill: 'forwards' });
      f.style.overflow = 'visible';
      const sr = s.getBoundingClientRect();
      const rr = r.getBoundingClientRect();
      const dx = target.cx - (sr.left - rr.left + sr.width / 2);
      const dy = target.cy - (sr.top - rr.top + sr.height / 2);
      const k = target.width / sr.width;
      await s.animate(
        [
          { transform: 'translate(0, 0) rotate(0deg) scale(1)' },
          { transform: `translate(${dx * 0.45}px, ${dy * 0.35 - 24}px) rotate(${target.rot * 0.5 - 4}deg) scale(${(1 + k) / 2 + 0.04})`, offset: 0.5 },
          { transform: `translate(${dx}px, ${dy}px) rotate(${target.rot}deg) scale(${k})` },
        ],
        { duration: 820, easing: 'cubic-bezier(.45, 0, .2, 1)', fill: 'forwards' },
      ).finished;
      finish();
    })().catch(finish);
    return () => {
      live = false;
    };
    // run once per print
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="printer no-export" ref={root} role="status" aria-label="Printing your photo strip">
      <div className="printer-flash" ref={flash} />
      <div className="printer-booth">
        <div className="printer-slot" ref={slot}>
          <span className="printer-label">printing…</span>
        </div>
        <div className="printer-feed" ref={feed}>
          <div className="printer-strip strip" ref={strip}>
            {srcs.map((src, i) => (
              <div className="strip-frame" key={i}>
                <img src={src} alt="" draggable={false} style={{ animationDelay: `${0.5 + i * 0.45}s` }} />
              </div>
            ))}
            <div className="strip-label">· · ·</div>
          </div>
        </div>
      </div>
    </div>
  );
}
