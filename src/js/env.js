import media from '../data/media.generated.json';

export const BASE = import.meta.env.BASE_URL;
export const url = (path) => `${BASE}${path}`.replace(/\/{2,}/g, '/');

// full  = desktop with fine pointer and motion: choreographed scenes & fluid transitions
// lite  = phones/tablets: clean vertical flow with gentle reveals
// still = prefers-reduced-motion: calm static experience
const FULL = '(min-width: 900px) and (min-height: 560px) and (hover: hover) and (pointer: fine)';
const REDUCED = '(prefers-reduced-motion: reduce)';

export const mode = matchMedia(REDUCED).matches ? 'still' : matchMedia(FULL).matches ? 'full' : 'lite';
export const isFull = mode === 'full';

[FULL, REDUCED].forEach((q) => matchMedia(q).addEventListener('change', () => location.reload()));

export const galleryMedia = media.gallery;

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smoothstep = (t) => {
  const c = clamp(t);
  return c * c * (3 - 2 * c);
};

/** Deterministic PRNG so scrubbed transitions render identically on every scroll pass. */
export function rng(seed = 1) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Document-space top of an element, ignoring transforms. */
export function docTop(el) {
  let y = 0;
  for (let n = el; n; n = n.offsetParent) y += n.offsetTop;
  return y;
}

/** Offset of `el` inside `ancestor`, ignoring transforms. */
export function offsetWithin(el, ancestor) {
  let x = 0;
  let y = 0;
  for (let n = el; n && n !== ancestor; n = n.offsetParent) {
    x += n.offsetLeft;
    y += n.offsetTop;
  }
  return { x, y };
}
