import type { Surface } from './types';

/*
 * Surfaces are painted once onto a canvas and reused as a tiling PNG.
 * Generating them (instead of shipping images or SVG filters) keeps the
 * prototype self-contained and makes image export reliable.
 */

const cache = new Map<Surface, string>();

function rand(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const BASE: Record<Surface, string> = {
  sky: '#D9E6F5',
  cork: '#C2956A',
  linen: '#ECE4D4',
  kraft: '#C7A57B',
  felt: '#A3AC92',
  paper: '#F9FAFC',
};

export const SURFACE_BASE = BASE;

export function texture(surface: Surface): string {
  const hit = cache.get(surface);
  if (hit) return hit;
  const T = 320;
  const c = document.createElement('canvas');
  c.width = c.height = T;
  const g = c.getContext('2d')!;
  const r = rand(surface.length * 7919 + 13);
  g.fillStyle = BASE[surface];
  g.fillRect(0, 0, T, T);

  const dot = (x: number, y: number, rad: number, col: string, a: number) => {
    g.globalAlpha = a;
    g.fillStyle = col;
    // draw wrapped so the tile repeats without seams
    for (const dx of [-T, 0, T]) for (const dy of [-T, 0, T]) {
      g.beginPath();
      g.arc(x + dx, y + dy, rad, 0, Math.PI * 2);
      g.fill();
    }
  };

  if (surface === 'cork') {
    for (let i = 0; i < 2600; i++) dot(r() * T, r() * T, 0.4 + r() * 1.7, r() > 0.45 ? '#7E5A35' : '#E7C79C', 0.12 + r() * 0.35);
    for (let i = 0; i < 260; i++) dot(r() * T, r() * T, 1.5 + r() * 2.6, r() > 0.5 ? '#6E4C2B' : '#DDBB8E', 0.08 + r() * 0.16);
    for (let i = 0; i < 900; i++) dot(r() * T, r() * T, 0.35, '#3D2A16', 0.25 + r() * 0.3);
  } else if (surface === 'linen' || surface === 'sky') {
    const dark = surface === 'sky' ? '#6F8FBD' : '#9C8E73';
    g.lineWidth = 1;
    for (let i = 0; i < T; i += 2) {
      g.globalAlpha = 0.05 + r() * 0.08;
      g.strokeStyle = r() > 0.5 ? dark : '#FFFFFF';
      g.beginPath(); g.moveTo(0, i + 0.5); g.lineTo(T, i + 0.5 + (r() - 0.5)); g.stroke();
      g.globalAlpha = 0.04 + r() * 0.07;
      g.beginPath(); g.moveTo(i + 0.5, 0); g.lineTo(i + 0.5 + (r() - 0.5), T); g.stroke();
    }
    for (let i = 0; i < 500; i++) dot(r() * T, r() * T, 0.5 + r(), surface === 'sky' ? '#5F7FAE' : '#8C7C5E', 0.05 + r() * 0.08);
  } else if (surface === 'kraft') {
    for (let i = 0; i < 1400; i++) dot(r() * T, r() * T, 0.4 + r() * 1.1, r() > 0.5 ? '#8E6B43' : '#E3C59B', 0.08 + r() * 0.2);
    g.lineCap = 'round';
    for (let i = 0; i < 420; i++) {
      const x = r() * T, y = r() * T, a = r() * Math.PI, l = 3 + r() * 9;
      g.globalAlpha = 0.1 + r() * 0.2;
      g.strokeStyle = r() > 0.5 ? '#7A5933' : '#EBD3AE';
      g.lineWidth = 0.5 + r() * 0.6;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
    }
  } else if (surface === 'felt') {
    for (let i = 0; i < 5200; i++) dot(r() * T, r() * T, 0.4 + r() * 1.3, r() > 0.5 ? '#6E785E' : '#C9D0BA', 0.07 + r() * 0.16);
    g.lineCap = 'round';
    for (let i = 0; i < 700; i++) {
      const x = r() * T, y = r() * T, a = r() * Math.PI * 2, l = 2 + r() * 5;
      g.globalAlpha = 0.12 + r() * 0.12;
      g.strokeStyle = r() > 0.5 ? '#5F694F' : '#D6DCC8';
      g.lineWidth = 0.6;
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + r() * 3, y + r() * 3, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
    }
  } else {
    for (let i = 0; i < 2400; i++) dot(r() * T, r() * T, 0.3 + r() * 0.9, r() > 0.5 ? '#AFBCCF' : '#FFFFFF', 0.04 + r() * 0.08);
  }
  g.globalAlpha = 1;
  const url = c.toDataURL('image/png');
  cache.set(surface, url);
  return url;
}
