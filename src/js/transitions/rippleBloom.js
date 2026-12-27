// RIPPLE BLOOM — soft concentric water-droplet circles swell gently in a diagonal wave
// across a hexagonal grid in pale sage and soft mist, then recede like calm tidewater
// to uncover the Design Archive.
import { fxLayer } from '../scenes.js';
import { clamp, smoothstep } from '../env.js';

export function rippleBloom({
  spacing = 32,
  baseColor = '#161519',
  accentColor = '#3a161e',
  origin = [0.05, 0.95],
} = {}) {
  return {
    build(tl, ctx) {
      const canvas = document.createElement('canvas');
      fxLayer().append(canvas);
      const g = canvas.getContext('2d');
      let nodes = [];
      let dpr = 1;
      const rMax = spacing * 0.64;

      const resize = () => {
        dpr = Math.min(devicePixelRatio || 1, 1.5);
        canvas.width = ctx.W * dpr;
        canvas.height = ctx.H * dpr;
        const ox = origin[0] * ctx.W;
        const oy = origin[1] * ctx.H;
        const far = Math.hypot(Math.max(ox, ctx.W - ox), Math.max(oy, ctx.H - oy));
        const rowH = spacing * 0.866;
        nodes = [];
        for (let j = 0, y = 0; y < ctx.H + rowH; j++, y = j * rowH) {
          for (let x = j % 2 ? spacing / 2 : 0; x < ctx.W + spacing; x += spacing) {
            nodes.push([x, y, Math.hypot(x - ox, y - oy) / far]);
          }
        }
      };
      resize();

      const drawPass = (radiusFn, fill, offset = 0) => {
        g.fillStyle = fill;
        g.beginPath();
        for (const [x, y, d] of nodes) {
          const r = radiusFn(d);
          if (r <= 0.4) continue;
          g.moveTo(x + offset + r, y + offset);
          g.arc(x + offset, y + offset, r, 0, Math.PI * 2);
        }
        g.fill();
      };

      const update = (p) => {
        const on = p > 0 && p < 1;
        canvas.classList.toggle('is-on', on);
        if (!on) return;

        g.setTransform(dpr, 0, 0, dpr, 0, 0);
        g.clearRect(0, 0, ctx.W, ctx.H);

        const radius =
          p <= 0.5
            ? (d) => smoothstep(clamp((p / 0.5) * 1.65 - d * 0.65)) * rMax
            : (d) => smoothstep(clamp(1 - (((p - 0.5) / 0.5) * 1.65 - d * 0.65))) * rMax;

        // Soft trailing mist layer followed by primary serene sage-sky droplets
        drawPass((d) => radius(d) * 1.05, accentColor, 0);
        drawPass((d) => radius(d) * 0.96, baseColor, 0);
      };

      tl.to(
        ctx.Ain,
        { scale: 0.985, transformOrigin: () => `50% ${ctx.aOffset + ctx.H / 2}px`, duration: 0.5, ease: 'sine.inOut' },
        0,
      );

      return { update, refresh: resize, hideAt: 0.5, introAt: 0.72 };
    },
  };
}
