// Top bar chapter indicator, frosted Index drawer, and silky mist jump transitions.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { docTop, isFull } from '../env.js';
import { scrollToY, lockScroll } from '../smooth.js';

export function initNav(scenes) {
  const pageNo = document.getElementById('pageNo');
  const chapterName = document.getElementById('chapterName');
  const menuBtn = document.getElementById('menuBtn');
  const drawer = document.getElementById('indexDrawer');
  const items = [...drawer.querySelectorAll('li')];
  const names = items.map((li) => li.querySelector('.idx-name'));

  // ---------- Subtle chapter tracker ----------
  let current = -1;
  const setChapter = (i) => {
    if (i === current) return;
    current = i;
    const label = scenes[i].dataset.chapter;
    const pg = String(i + 1).padStart(2, '0');
    gsap
      .timeline()
      .to(chapterName, { yPercent: -100, opacity: 0, duration: 0.22, ease: 'power2.in' })
      .add(() => {
        chapterName.textContent = label;
        pageNo.textContent = pg;
      })
      .fromTo(
        chapterName,
        { yPercent: 100, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.42, ease: 'power3.out' },
      );
  };

  const track = () => {
    const y = window.scrollY + innerHeight * 0.45;
    let i = 0;
    scenes.forEach((s, k) => {
      if (docTop(s) <= y) i = k;
    });
    setChapter(i);
  };

  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: track });
  track();

  // ---------- Frosted Index drawer ----------
  let open = false;
  const toggleMenu = (state = !open) => {
    open = state;
    menuBtn.setAttribute('aria-expanded', String(open));
    const r = menuBtn.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;

    if (open) {
      drawer.hidden = false;
      lockScroll(true);
      gsap.fromTo(
        drawer,
        { clipPath: `circle(0px at ${cx}px ${cy}px)`, opacity: 0.4 },
        {
          clipPath: `circle(${Math.hypot(innerWidth, innerHeight)}px at ${cx}px ${cy}px)`,
          opacity: 1,
          duration: 0.72,
          ease: 'power3.inOut',
        },
      );
      gsap.fromTo(
        items,
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.55, ease: 'power3.out', stagger: 0.045, delay: 0.18 },
      );
      items[0]?.querySelector('a')?.focus({ preventScroll: true });
    } else {
      gsap.to(drawer, {
        clipPath: `circle(0px at ${cx}px ${cy}px)`,
        opacity: 0,
        duration: 0.48,
        ease: 'power3.inOut',
        onComplete: () => {
          drawer.hidden = true;
          lockScroll(false);
        },
      });
    }
  };

  menuBtn.addEventListener('click', () => toggleMenu());
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && open) toggleMenu(false);
  });

  names.forEach((n) => {
    const a = n.closest('a');
    const weigh = (wght) => () =>
      gsap.to(n, { '--wght': wght, duration: 0.4, ease: 'power3.out' });
    a.addEventListener('pointerenter', weigh(620));
    a.addEventListener('pointerleave', weigh(450));
    a.addEventListener('focus', weigh(620));
    a.addEventListener('blur', weigh(450));
  });

  // ---------- Silky alabaster mist jump veil ----------
  const veil = document.createElement('div');
  veil.className = 'jump-veil';
  veil.setAttribute('aria-hidden', 'true');
  veil.innerHTML =
    '<div class="jump-veil__inner">' +
    '<p class="jump-veil__eyebrow">Moving to</p>' +
    '<p class="jump-veil__title"></p>' +
    '</div>';
  document.body.append(veil);

  const veilInner = veil.querySelector('.jump-veil__inner');
  const veilTitle = veil.querySelector('.jump-veil__title');
  let jumping = false;

  const jumpTo = (id) => {
    const target = document.getElementById(id);
    if (!target || jumping) return;
    const y = docTop(target);
    if (!isFull) {
      scrollToY(y);
      return;
    }

    jumping = true;
    veilTitle.textContent = target.dataset.chapter || 'Section';

    gsap
      .timeline({ onComplete: () => { jumping = false; } })
      .set(veil, { visibility: 'visible', opacity: 0 })
      .set(veilInner, { y: 14, opacity: 0 })
      .to(veil, { opacity: 1, duration: 0.4, ease: 'power2.inOut' })
      .to(veilInner, { y: 0, opacity: 1, duration: 0.36, ease: 'power3.out' }, '-=0.18')
      .add(() => {
        scrollToY(y, { immediate: true });
        ScrollTrigger.update();
      })
      .to(veilInner, { y: -12, opacity: 0, duration: 0.3, ease: 'power2.in' }, '+=0.18')
      .to(veil, { opacity: 0, duration: 0.46, ease: 'power2.inOut' }, '-=0.14')
      .set(veil, { visibility: 'hidden' });
  };

  document.addEventListener('click', (e) => {
    const link = e.target.closest('[data-jump]');
    if (!link) return;
    e.preventDefault();
    const id = link.dataset.jump;
    if (open) {
      toggleMenu(false);
      gsap.delayedCall(0.28, () => jumpTo(id));
    } else {
      jumpTo(id);
    }
  });

  return { jumpTo };
}
