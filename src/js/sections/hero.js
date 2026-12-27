// Overview / Hero: serene editorial entrance, ambient breathing light, cursor softness wave,
// and a soft luminous glow following the pointer over the portrait.
import { gsap } from 'gsap';
import { splitChars, cycleWords, proximityWeight } from '../motion.js';

export function initHero({ full, still }) {
  const hero = document.getElementById('hero');
  const title = document.getElementById('heroTitle');
  const figure = document.getElementById('heroFigure');
  const frame = document.getElementById('heroFrame');
  const orbs = hero.querySelectorAll('.orb');

  if (still) return { intro: gsap.timeline({ paused: true }) };

  const chars = splitChars(title);

  // Subtle ambient breathing for soft background orbs
  orbs.forEach((orb, i) => {
    gsap.to(orb, {
      x: i % 2 === 0 ? 28 : -24,
      y: i % 2 === 0 ? -20 : 22,
      scale: 1.07,
      duration: 9 + i * 2.5,
      ease: 'sine.inOut',
      repeat: -1,
      yoyo: true,
    });
  });

  // Luminous light bloom following the pointer across the portrait frame
  const gx = gsap.quickTo(frame, '--gx', { duration: 0.45, ease: 'power3.out' });
  const gy = gsap.quickTo(frame, '--gy', { duration: 0.45, ease: 'power3.out' });
  frame.addEventListener('pointerenter', () => frame.style.setProperty('--go', '1'));
  frame.addEventListener('pointerleave', () => frame.style.setProperty('--go', '0'));
  frame.addEventListener('pointermove', (e) => {
    const r = frame.getBoundingClientRect();
    gx(`${((e.clientX - r.left) / r.width) * 100}%`);
    gy(`${((e.clientY - r.top) / r.height) * 100}%`);
  });

  if (full) {
    proximityWeight(title, chars, { radius: 260, restWght: 500, nearWght: 700 });

    // Whisper-soft parallax drift
    const layers = [
      [hero.querySelector('.hero__atmosphere'), -14],
      [figure, 12],
    ].map(([el, depth]) => ({
      x: gsap.quickTo(el, 'x', { duration: 1.2, ease: 'power3.out' }),
      y: gsap.quickTo(el, 'y', { duration: 1.2, ease: 'power3.out' }),
      depth,
    }));

    hero.addEventListener(
      'pointermove',
      (e) => {
        const nx = e.clientX / innerWidth - 0.5;
        const ny = e.clientY / innerHeight - 0.5;
        layers.forEach((l) => {
          l.x(nx * l.depth);
          l.y(ny * l.depth);
        });
      },
      { passive: true },
    );
  }

  const intro = gsap.timeline({
    paused: true,
    onComplete: () => cycleWords(document.getElementById('heroCycle')),
  });

  intro
    .from(hero.querySelector('.hero__eyebrow'), { y: 14, opacity: 0, duration: 0.65, ease: 'power3.out' }, 0.05)
    .from(chars, { y: 26, opacity: 0, duration: 0.85, ease: 'power3.out', stagger: 0.022 }, 0.12)
    .from(
      hero.querySelectorAll('.hero__role, .hero__lead, .hero__actions'),
      { y: 20, opacity: 0, duration: 0.75, ease: 'power3.out', stagger: 0.1 },
      0.38,
    )
    .from(figure, { y: 28, opacity: 0, scale: 0.96, duration: 1.0, ease: 'power3.out' }, 0.25)
    .from(hero.querySelector('.hero__scroll'), { opacity: 0, y: 12, duration: 0.7, ease: 'power2.out' }, 0.85);

  return { intro };
}
