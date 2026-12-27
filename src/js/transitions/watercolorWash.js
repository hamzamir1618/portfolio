// WATERCOLOR WASH — soft, feathered organic watercolor blooms gently pool across the screen
// in translucent eucalyptus, warm sand, and ivory tones, then lift softly like morning mist
// to unveil Capabilities.
import { fxLayer } from '../scenes.js';
import { clamp, lerp, rng, smoothstep } from '../env.js';

function createSoftBloom(seed, rgb) {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  const rand = rng(seed);
  const cx = size / 2;
  const cy = size / 2;

  const grad = g.createRadialGradient(cx, cy, size * 0.08, cx, cy, size * 0.46);
  grad.addColorStop(0, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0.95)`);
  grad.addColorStop(0.68, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0.84)`);
  grad.addColorStop(1, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0)`);

  g.fillStyle = grad;
  g.beginPath();
  const k = [rand() * 6, rand() * 6, rand() * 6];
  for (let i = 0; i <= 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    const r =
      size *
      (0.36 +
        0.042 * Math.sin(a * 3 + k[0]) +
        0.03 * Math.sin(a * 5 + k[1]) +
        0.018 * Math.sin(a * 7 + k[2]));
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) g.moveTo(x, y);
    else g.lineTo(x, y);
  }
  g.closePath();
  g.fill();
  return c;
}

const PALETTE = [
  [54, 21, 28],   // deep velvety crimson
  [26, 25, 30],   // smoked charcoal
  [76, 26, 36],   // muted garnet wash
  [20, 20, 24],   // obsidian mist
  [42, 18, 24],   // dark burgundy shadow
];

export function watercolorWash({ seed = 19 } = {}) {
  return {
    build(tl, ctx) {
      const canvas = document.createElement('canvas');
      fxLayer().append(canvas);
      const g = canvas.getContext('2d');
      let dpr = 1;

      const blooms = PALETTE.map((rgb, i) => createSoftBloom(seed + i * 7, rgb));
      const maskBlob = createSoftBloom(seed + 99, [18, 18, 21]);

      const rand = rng(seed);
      const spread = [
        [0, 0.28, 0.42, 0.14, 1.95, 0.0, 0.44],
        [1, 0.72, 0.34, 0.14, 2.05, 0.04, 0.46],
        [2, 0.52, 0.78, 0.12, 2.1, 0.08, 0.48],
        [4, 0.14, 0.82, 0.12, 1.85, 0.12, 0.49],
        [3, 0.86, 0.74, 0.14, 1.9, 0.14, 0.5],
      ].map((b) => [...b, rand() * Math.PI * 2]);

      const clearPlan = [
        [0.5, 0.46, 0.0, 2.6, 0.52, 0.94],
        [0.2, 0.25, 0.0, 2.2, 0.56, 0.97],
        [0.8, 0.72, 0.0, 2.2, 0.58, 0.99],
      ].map((b) => [...b, rand() * Math.PI * 2]);

      const resize = () => {
        dpr = Math.min(devicePixelRatio || 1, 1.5);
        canvas.width = ctx.W * dpr;
        canvas.height = ctx.H * dpr;
      };
      resize();

      const stamp = (img, x, y, size, rot) => {
        g.save();
        g.translate(x, y);
        g.rotate(rot);
        g.drawImage(img, -size / 2, -size / 2, size, size);
        g.restore();
      };

      const update = (p) => {
        const on = p > 0 && p < 1;
        canvas.classList.toggle('is-on', on);
        if (!on) return;

        const { W, H } = ctx;
        const maxDim = Math.max(W, H);
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
        g.globalCompositeOperation = 'source-over';
        g.clearRect(0, 0, W, H);

        if (p <= 0.5) {
          for (const s of spread) {
            const q = smoothstep((p - s[5]) / (s[6] - s[5]));
            if (q <= 0) continue;
            const z = lerp(s[3], s[4], q) * maxDim;
            stamp(blooms[s[0]], s[1] * W, s[2] * H, z, s[7] + q * 0.2);
          }
          const veil = smoothstep((p - 0.36) / 0.14);
          if (veil > 0) {
            g.globalAlpha = veil;
            g.fillStyle = '#131216';
            g.fillRect(0, 0, W, H);
            g.globalAlpha = 1;
          }
          return;
        }

        g.fillStyle = '#131216';
        g.fillRect(0, 0, W, H);
        g.globalCompositeOperation = 'destination-out';
        for (const c of clearPlan) {
          const q = smoothstep((p - c[4]) / (c[5] - c[4]));
          if (q <= 0) continue;
          const z = lerp(c[2], c[3], q) * maxDim;
          stamp(maskBlob, c[0] * W, c[1] * H, z, c[6] - q * 0.15);
        }
        const finish = smoothstep((p - 0.88) / 0.12);
        if (finish > 0) {
          g.globalAlpha = finish;
          g.fillRect(0, 0, W, H);
          g.globalAlpha = 1;
        }
        g.globalCompositeOperation = 'source-over';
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
