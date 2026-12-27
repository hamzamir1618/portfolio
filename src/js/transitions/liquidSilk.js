// LIQUID SILK — layered organic sine-wave silk veils flow smoothly across the viewport,
// cradling a whispered chapter title before receding cleanly into Selected Work.
import { fxLayer } from '../scenes.js';
import { clamp, smoothstep } from '../env.js';

export function liquidSilk({ kicker = 'Chapter 04', word = 'Selected Work' } = {}) {
  return {
    build(tl, ctx) {
      const root = document.createElement('div');
      root.className = 'silk-fx';
      root.innerHTML =
        '<canvas class="silk-fx__canvas"></canvas>' +
        `<div class="silk-fx__label"><p class="silk-fx__kicker">${kicker}</p><p class="silk-fx__word">${word}</p></div>`;
      fxLayer().append(root);

      const canvas = root.querySelector('canvas');
      const label = root.querySelector('.silk-fx__label');
      const g = canvas.getContext('2d');
      let dpr = 1;

      const resize = () => {
        dpr = Math.min(devicePixelRatio || 1, 1.5);
        canvas.width = ctx.W * dpr;
        canvas.height = ctx.H * dpr;
      };
      resize();

      const layers = [
        { color: '#1b1a1f', delay: 0.0, amp: 38, freq: 1.8, phase: 0.4 },
        { color: '#34151c', delay: 0.055, amp: 30, freq: 2.3, phase: 2.1 },
        { color: '#141317', delay: 0.11, amp: 26, freq: 1.5, phase: 4.0 },
      ];

      const drawWave = (W, H, yBase, amp, freq, phase, fillFromTop) => {
        g.beginPath();
        const steps = 42;
        for (let i = 0; i <= steps; i++) {
          const x = (i / steps) * W;
          const u = i / steps;
          const wave =
            Math.sin(u * Math.PI * freq + phase) * amp +
            Math.cos(u * Math.PI * (freq * 1.6) - phase * 0.7) * (amp * 0.35);
          const y = yBase + wave;
          if (i === 0) g.moveTo(x, y);
          else g.lineTo(x, y);
        }
        if (fillFromTop) {
          g.lineTo(W, 0);
          g.lineTo(0, 0);
        } else {
          g.lineTo(W, H);
          g.lineTo(0, H);
        }
        g.closePath();
        g.fill();
      };

      const update = (p) => {
        const on = p > 0 && p < 1;
        root.classList.toggle('is-on', on);
        if (!on) return;

        const { W, H } = ctx;
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
        g.clearRect(0, 0, W, H);

        if (p <= 0.52) {
          // Silk ribbons rise from bottom to smoothly cover the viewport
          for (const l of layers) {
            const q = smoothstep((p - l.delay) / (0.48 - l.delay));
            if (q <= 0) continue;
            const yBase = H + 70 - q * (H + 140);
            const curAmp = l.amp * Math.sin(q * Math.PI);
            g.fillStyle = l.color;
            drawWave(W, H, yBase, curAmp, l.freq, l.phase + q * 2.2, false);
          }
        } else {
          // Silk ribbons glide upward in reverse-delay order so the top layer peels first,
          // revealing each trailing pastel ribbon beneath with zero color jump at p = 0.52.
          for (let i = 0; i < layers.length; i++) {
            const l = layers[i];
            const d = (layers.length - 1 - i) * 0.055;
            const q = smoothstep((p - 0.52 - d) / (0.48 - d));
            const yBase = H + 70 - q * (H + 140);
            const curAmp = l.amp * Math.sin(q * Math.PI);
            g.fillStyle = l.color;
            drawWave(W, H, yBase, curAmp, l.freq, l.phase + 2.2 + q * 2.2, true);
          }
        }
      };

      tl.to(ctx.Ain, { opacity: 0.92, duration: 0.45, ease: 'sine.inOut' }, 0);
      tl.fromTo(label, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.16, ease: 'power2.out' }, 0.34);
      tl.to(label, { opacity: 0, y: -14, duration: 0.16, ease: 'power2.in' }, 0.54);

      return { update, refresh: resize, hideAt: 0.52, introAt: 0.74 };
    },
  };
}
