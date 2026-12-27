// APERTURE DIVE — the camera glides weightlessly into the rounded glass window on the
// About page, with delicate expanding light rings, handing off pixel-for-pixel into Experience.
import { fxLayer } from '../scenes.js';
import { offsetWithin } from '../env.js';

export function apertureDive({ panel, window: win, source }) {
  return {
    build(tl, ctx) {
      const copy = source.cloneNode(true);
      copy.removeAttribute('id');
      copy.querySelectorAll('[id],[data-intro]').forEach((n) => {
        n.removeAttribute('id');
        n.removeAttribute('data-intro');
      });
      copy.setAttribute('aria-hidden', 'true');
      win.append(copy);

      const mist = document.createElement('div');
      mist.className = 'aperture-mist';
      mist.innerHTML =
        '<div class="aperture-mist__ring aperture-mist__ring--1"></div>' +
        '<div class="aperture-mist__ring aperture-mist__ring--2"></div>';
      fxLayer().append(mist);

      const rings = mist.querySelectorAll('.aperture-mist__ring');
      const g = {};

      const measure = () => {
        const o = offsetWithin(panel, ctx.Ain);
        g.iw = panel.clientWidth;
        g.ih = panel.clientHeight;
        g.ix = o.x + panel.clientLeft;
        g.iy = o.y + panel.clientTop;
        g.scale = Math.max(ctx.W / g.iw, ctx.H / g.ih);
        g.ox = g.ix + g.iw / 2;
        g.oy = g.iy + g.ih / 2;
        g.dx = ctx.W / 2 - g.ox;
        g.dy = ctx.H / 2 - (g.oy - ctx.aOffset);
        win.style.transform = `scale(${g.iw / ctx.W}, ${g.ih / ctx.H})`;
      };
      measure();

      const labels = ctx.A.querySelectorAll('.about__portal-eyebrow, .about__portal-hint');
      tl.to(labels, { opacity: 0, y: -14, duration: 0.14, ease: 'power2.out' }, 0.02);
      tl.to(ctx.Ain, { scale: 0.97, transformOrigin: () => `${g.ox}px ${g.oy}px`, duration: 0.14, ease: 'sine.out' }, 0);
      tl.to(ctx.Ain, { scale: () => g.scale, x: () => g.dx, y: () => g.dy, duration: 0.68, ease: 'power3.inOut' }, 0.14);
      tl.to(panel, { borderRadius: 0, duration: 0.45, ease: 'power2.inOut' }, 0.35);

      tl.fromTo(mist, { opacity: 0 }, { opacity: 1, duration: 0.28, ease: 'sine.inOut' }, 0.32);
      tl.fromTo(rings, { scale: 0.72 }, { scale: 1.55, duration: 0.56, ease: 'power2.out', stagger: 0.06 }, 0.3);
      tl.to(mist, { opacity: 0, duration: 0.16, ease: 'sine.out' }, 0.76);

      // Seamless hand-off once the zoomed copy matches Experience pixel for pixel
      tl.to(ctx.A, { opacity: 0, duration: 0.08 }, 0.82);

      return {
        update: (p) => mist.classList.toggle('is-on', p > 0 && p < 1),
        refresh: measure,
        hideAt: 0.9,
        intro: false,
      };
    },
  };
}
