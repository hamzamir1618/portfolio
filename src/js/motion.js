// Calm, fluid typography and organic motion helpers.
import { gsap } from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { clamp, lerp } from './env.js';

export function splitChars(el) {
  if (el._split) return el._split.chars;
  el._split = SplitText.create(el, {
    type: 'words,chars',
    wordsClass: 'word',
    charsClass: 'char',
    aria: 'auto',
  });
  return el._split.chars;
}

/** Smooth, unhurried entrance for a section header. Uses fromTo so resize invalidation is safe. */
export function chapterReveal(head) {
  const tl = gsap.timeline({ paused: true });
  const eyebrow = head.querySelector('.eyebrow');
  const title = head.querySelector('.sec-title');
  const aside = head.querySelectorAll('.sec-aside, .exp-intro__desc, .exp-intro__cue, .contact__sub');

  if (eyebrow) {
    tl.fromTo(eyebrow, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55, ease: 'power3.out' }, 0);
  }
  if (title && !title.querySelector('.morph-word')) {
    const chars = splitChars(title);
    tl.fromTo(
      chars,
      { opacity: 0, y: 24, '--wght': 350 },
      { opacity: 1, y: 0, '--wght': 500, duration: 0.72, ease: 'power3.out', stagger: 0.014 },
      0.08,
    );
  } else if (title) {
    tl.fromTo(title, { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: 0.75, ease: 'power3.out' }, 0.08);
  }
  if (aside.length) {
    tl.fromTo(aside, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.65, ease: 'power3.out', stagger: 0.08 }, 0.24);
  }
  return tl;
}

/** Fit a nested timeline cleanly into `span` units of a scrubbed parent timeline. */
export function fit(tl, span) {
  return tl.timeScale(tl.duration() / span);
}

/** Silky vertical glide through a list of roles. */
export function cycleWords(el, { hold = 2.8 } = {}) {
  const words = el.dataset.words.split('|');
  let i = 0;

  const render = (word) => {
    const span = document.createElement('span');
    span.style.display = 'inline-block';
    span.textContent = word;
    el.replaceChildren(span);
    return span;
  };

  el.setAttribute('aria-label', words.join(', '));
  let active = render(words[0]);

  const step = () => {
    i = (i + 1) % words.length;
    gsap.to(active, {
      yPercent: -105,
      opacity: 0,
      duration: 0.42,
      ease: 'power2.inOut',
      onComplete: () => {
        active = render(words[i]);
        gsap.fromTo(
          active,
          { yPercent: 105, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.58, ease: 'power3.out' },
        );
      },
    });
  };

  return gsap.delayedCall(hold, function loop() {
    step();
    gsap.delayedCall(hold, loop);
  });
}

/** Graceful floating letter morph (Developer ⇄ Designer) with gentle parabolic arcs. */
export function morphWords(el, { hold = 3.2 } = {}) {
  const words = el.dataset.words.split('|');
  el.textContent = '';
  el.style.position = 'relative';

  const measure = (word) => {
    const probe = document.createElement('span');
    probe.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;left:0;top:0';
    const spans = [...word].map((c) => {
      const s = document.createElement('span');
      s.className = 'char';
      s.textContent = c;
      probe.append(s);
      return s;
    });
    el.append(probe);
    const out = { xs: spans.map((s) => s.offsetLeft), width: probe.offsetWidth, height: probe.offsetHeight };
    probe.remove();
    return out;
  };

  let index = 0;
  let geo = words.map(measure);
  let live = [];

  const createChar = (c, x) => {
    const s = document.createElement('span');
    s.className = 'char';
    s.textContent = c;
    s.style.cssText = 'position:absolute;left:0;top:0';
    gsap.set(s, { x });
    el.append(s);
    return { c, el: s, x };
  };

  const setBox = (g) => gsap.set(el, { width: g.width, height: g.height });
  live = [...words[0]].map((c, i) => createChar(c, geo[0].xs[i]));
  setBox(geo[0]);

  const swap = () => {
    const nextIndex = (index + 1) % words.length;
    const target = words[nextIndex];
    const g = geo[nextIndex];
    const used = new Set();
    const nextLive = [];

    [...target].forEach((c, i) => {
      let best = -1;
      live.forEach((l, j) => {
        if (used.has(j) || l.c !== c) return;
        if (best < 0 || Math.abs(l.x - g.xs[i]) < Math.abs(live[best].x - g.xs[i])) best = j;
      });
      if (best >= 0) {
        used.add(best);
        const l = live[best];
        const arc = (i % 2 === 0 ? -1 : 1) * g.height * 0.22;
        gsap.timeline()
          .to(l.el, { x: g.xs[i], duration: 0.9, ease: 'power3.inOut' }, 0)
          .to(l.el, { y: arc, duration: 0.45, ease: 'sine.out' }, 0)
          .to(l.el, { y: 0, duration: 0.45, ease: 'sine.inOut' }, 0.45);
        l.x = g.xs[i];
        nextLive.push(l);
      } else {
        const n = createChar(c, g.xs[i]);
        gsap.fromTo(
          n.el,
          { y: -16, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.65, delay: 0.28, ease: 'power3.out' },
        );
        nextLive.push(n);
      }
    });

    live.forEach((l, j) => {
      if (used.has(j)) return;
      gsap.to(l.el, {
        y: 16,
        opacity: 0,
        duration: 0.45,
        ease: 'power2.inOut',
        onComplete: () => l.el.remove(),
      });
    });

    gsap.to(el, { width: g.width, duration: 0.9, ease: 'power3.inOut' });
    live = nextLive;
    index = nextIndex;
  };

  window.addEventListener('resize', () => {
    geo = words.map(measure);
    live.forEach((l, i) => {
      l.x = geo[index].xs[i];
      gsap.set(l.el, { x: l.x });
    });
    setBox(geo[index]);
  });

  let timer = null;
  return {
    start() {
      if (!timer) {
        timer = gsap.delayedCall(hold, function loop() {
          swap();
          timer = gsap.delayedCall(hold, loop);
        });
      }
    },
    stop() {
      timer?.kill();
      timer = null;
    },
  };
}

/** Fluid variable-font weight ripple following cursor proximity (Space Grotesk wght). */
export function proximityWeight(el, chars, { radius = 260, restWght = 500, nearWght = 700 } = {}) {
  let setters = null;
  const initSetters = () =>
    chars.map((c) => ({
      c,
      w: gsap.quickTo(c, '--wght', { duration: 0.5, ease: 'power3.out' }),
    }));

  let px = -9999;
  let py = -9999;
  let raf = 0;

  const update = () => {
    raf = 0;
    if (!setters) {
      if (chars.some((c) => gsap.isTweening(c))) return;
      setters = initSetters();
    }
    setters.forEach(({ c, w }) => {
      const r = c.getBoundingClientRect();
      const d = Math.hypot(px - (r.left + r.width / 2), py - (r.top + r.height / 2));
      const f = Math.pow(1 - clamp(d / radius), 1.8);
      w(lerp(restWght, nearWght, f));
    });
  };

  window.addEventListener(
    'pointermove',
    (e) => {
      px = e.clientX;
      py = e.clientY;
      if (!raf) raf = requestAnimationFrame(update);
    },
    { passive: true },
  );

  el.addEventListener('pointerleave', () => {
    px = py = -9999;
    if (setters) update();
  });

  chars.forEach((c) => gsap.set(c, { '--wght': restWght }));
}

/** Gentle tabular count-up tween. */
export function countUp(el) {
  const to = Number(el.dataset.count);
  const obj = { v: 0 };
  return gsap.to(obj, {
    v: to,
    duration: 1.5,
    ease: 'power3.out',
    paused: true,
    onUpdate: () => {
      el.textContent = Math.round(obj.v);
    },
  });
}
