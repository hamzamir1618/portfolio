// Scene boundary choreographer: holds two adjacent scenes smoothly in the viewport
// while a scrubbed creative transition plays seamlessly between them.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { docTop } from './env.js';
import { chapterReveal, fit } from './motion.js';

export const fxLayer = () => document.getElementById('fx');
const boundaries = [];

export function boundary(A, B, effect, { length = 1.85 } = {}) {
  const gap = document.createElement('div');
  gap.className = 'scene-gap';
  gap.setAttribute('aria-hidden', 'true');
  B.before(gap);

  const ctx = {
    A,
    B,
    Ain: A.querySelector('.scene__inner'),
    Bin: B.querySelector('.scene__inner'),
    W: innerWidth,
    H: innerHeight,
    get aOffset() {
      return A.offsetHeight - this.H;
    },
  };

  const tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
  const api = effect.build(tl, ctx) || {};

  const head = B.querySelector('[data-intro]');
  if (head && api.intro !== false) {
    tl.add(fit(chapterReveal(head).paused(false), api.introSpan ?? 0.28), api.introAt ?? 0.72);
  }

  tl.set(A, { visibility: 'hidden' }, api.hideAt ?? 0.999);
  tl.set({}, {}, 1);

  let progress = 0;
  const st = ScrollTrigger.create({
    start: () => docTop(A) + A.offsetHeight - innerHeight,
    end: () => docTop(B),
    onUpdate: (self) => apply(self.progress),
  });

  function apply(p) {
    progress = p;
    const L = st.end - st.start;
    const active = p > 0 && p < 1;
    gsap.set(A, { y: p > 0 ? p * L : 0 });
    gsap.set(B, { y: active ? (p - 1) * L : 0 });
    tl.progress(p);
    api.update?.(p);
  }

  const b = {
    A,
    B,
    gap,
    st,
    tl,
    api,
    ctx,
    get progress() {
      return progress;
    },
    setGap() {
      gap.style.height = `${Math.max(0, length - 1) * innerHeight}px`;
    },
    reset() {
      gsap.set([A, B], { y: 0 });
      tl.progress(0);
      api.update?.(0);
    },
    reapply() {
      ctx.W = innerWidth;
      ctx.H = innerHeight;
      api.refresh?.();
      tl.invalidate();
      apply(st.progress);
    },
  };

  b.setGap();
  boundaries.push(b);
  return b;
}

ScrollTrigger.addEventListener('refreshInit', () => {
  boundaries.forEach((b) => {
    b.reset();
    b.setGap();
  });
});

ScrollTrigger.addEventListener('refresh', () => {
  boundaries.forEach((b) => b.reapply());
});

export const getBoundaries = () => boundaries;
