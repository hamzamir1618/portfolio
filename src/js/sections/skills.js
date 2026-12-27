// Capabilities: serene SVG Discipline Radar chart and airy skill card reveals.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const NS = 'http://www.w3.org/2000/svg';

function drawRadar(el) {
  const stats = el.dataset.stats.split(',').map((pair) => {
    const [name, val] = pair.split(':');
    return [name, Number(val) / 100];
  });
  const svg = el.querySelector('svg');
  const cx = 120;
  const cy = 120;
  const radius = 74;

  const pt = (i, k) => {
    const a = -Math.PI / 2 + (i / stats.length) * Math.PI * 2;
    return [cx + Math.cos(a) * radius * k, cy + Math.sin(a) * radius * k];
  };

  const add = (tag, attrs, text) => {
    const node = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
    if (text) node.textContent = text;
    svg.append(node);
    return node;
  };

  const ringPts = (k) => stats.map((_, i) => pt(i, k).join(',')).join(' ');
  [0.25, 0.5, 0.75].forEach((k) => add('polygon', { class: 'r-ring', points: ringPts(k) }));
  add('polygon', { class: 'r-ring r-ring--outer', points: ringPts(1) });

  stats.forEach((_, i) => {
    const [x, y] = pt(i, 1);
    add('line', { class: 'r-spoke', x1: cx, y1: cy, x2: x, y2: y });
  });

  const area = add('polygon', {
    class: 'r-area',
    points: stats.map(([, v], i) => pt(i, v).join(',')).join(' '),
  });

  const dots = stats.map(([, v], i) => {
    const [x, y] = pt(i, v);
    return add('circle', { class: 'r-dot', cx: x, cy: y, r: 3.5 });
  });

  stats.forEach(([name], i) => {
    const [x, y] = pt(i, 1.28);
    add('text', { class: 'r-label', x, y: y + 3 }, name);
  });

  return { area, dots };
}

export function initSkills({ still }) {
  const sec = document.getElementById('skills');
  const radar = document.getElementById('disciplineRadar');
  const { area, dots } = drawRadar(radar);
  if (still) return;

  const profile = sec.querySelector('.profile-card');
  gsap
    .timeline({ scrollTrigger: { trigger: profile, start: 'top 86%', once: true } })
    .from(profile, { y: 28, opacity: 0, duration: 0.85, ease: 'power3.out' })
    .from(area, { scale: 0.2, opacity: 0, transformOrigin: '120px 120px', duration: 0.9, ease: 'power3.out' }, 0.3)
    .from(dots, { scale: 0, opacity: 0, transformOrigin: 'center', duration: 0.45, ease: 'power2.out', stagger: 0.05 }, 0.65);

  const cards = sec.querySelectorAll('.cap-card');
  gsap.set(cards, { opacity: 0, y: 26 });
  ScrollTrigger.batch(cards, {
    start: 'top 90%',
    once: true,
    onEnter: (batch) =>
      gsap.to(batch, { opacity: 1, y: 0, duration: 0.75, ease: 'power3.out', stagger: 0.08 }),
  });
}
