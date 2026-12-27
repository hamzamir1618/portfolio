// Selected Work: fluid FLIP filtering, whisper-soft 3D light sheen, and live iframe preview modal.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Flip } from 'gsap/Flip';
import { lockScroll } from '../smooth.js';

function initPreviewModal(frontendCards) {
  const modal = document.getElementById('previewModal');
  if (!modal || !frontendCards.length) return;

  const backdrop = document.getElementById('previewBackdrop');
  const shell = document.getElementById('previewShell');
  const badge = document.getElementById('previewBadge');
  const title = document.getElementById('previewTitle');
  const urlLabel = document.getElementById('previewUrl');
  const count = document.getElementById('previewCount');
  const repoBtn = document.getElementById('previewRepo');
  const extBtn = document.getElementById('previewExternal');
  const closeBtn = document.getElementById('previewClose');
  const prevBtn = document.getElementById('previewPrev');
  const nextBtn = document.getElementById('previewNext');
  const loader = document.getElementById('previewLoader');
  const frame = document.getElementById('previewFrame');
  const vpBtns = [...modal.querySelectorAll('.preview__vp')];

  let currentIndex = 0;
  let opener = null;

  const loadProject = (idx) => {
    currentIndex = (idx + frontendCards.length) % frontendCards.length;
    const card = frontendCards[currentIndex];
    const liveUrl = card.dataset.previewUrl;
    const name = card.dataset.previewTitle || card.querySelector('.p-card__title')?.textContent || 'Live Preview';
    const repoUrl = card.dataset.previewRepo;
    const no = card.querySelector('.p-card__index')?.textContent || `0${currentIndex + 1}`;

    badge.textContent = no;
    title.textContent = name;
    try {
      urlLabel.textContent = new URL(liveUrl).host;
    } catch {
      urlLabel.textContent = liveUrl;
    }
    count.textContent = `${currentIndex + 1} / ${frontendCards.length}`;
    extBtn.href = liveUrl;

    if (repoUrl) {
      repoBtn.href = repoUrl;
      repoBtn.hidden = false;
    } else {
      repoBtn.hidden = true;
    }

    loader.classList.remove('is-loaded');
    frame.src = liveUrl;
  };

  frame.addEventListener('load', () => {
    if (frame.src && frame.src !== 'about:blank') {
      loader.classList.add('is-loaded');
    }
  });

  const open = (idx, triggerEl) => {
    opener = triggerEl;
    modal.hidden = false;
    lockScroll(true);
    loadProject(idx);
    gsap.fromTo(backdrop, { opacity: 0 }, { opacity: 1, duration: 0.35, ease: 'power2.out' });
    gsap.fromTo(
      shell,
      { scale: 0.94, y: 24, opacity: 0 },
      { scale: 1, y: 0, opacity: 1, duration: 0.5, ease: 'power3.out' },
    );
    closeBtn.focus({ preventScroll: true });
  };

  const close = () => {
    if (modal.hidden) return;
    gsap.to(shell, { scale: 0.96, y: 16, opacity: 0, duration: 0.26, ease: 'power2.in' });
    gsap.to(backdrop, {
      opacity: 0,
      duration: 0.3,
      onComplete: () => {
        modal.hidden = true;
        frame.src = 'about:blank';
        gsap.set(shell, { clearProps: 'all' });
        lockScroll(false);
        opener?.focus({ preventScroll: true });
      },
    });
  };

  vpBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const vp = btn.dataset.vp;
      vpBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      shell.classList.toggle('is-mobile', vp === 'mobile');
    });
  });

  prevBtn.addEventListener('click', () => loadProject(currentIndex - 1));
  nextBtn.addEventListener('click', () => loadProject(currentIndex + 1));
  closeBtn.addEventListener('click', close);
  backdrop.addEventListener('click', close);

  document.addEventListener('keydown', (e) => {
    if (modal.hidden) return;
    if (e.key === 'Escape') close();
  });

  frontendCards.forEach((card, i) => {
    const liveBtn = card.querySelector('[data-preview-trigger]');
    const visual = card.querySelector('.p-card__visual--interactive');
    liveBtn?.addEventListener('click', (e) => open(i, e.currentTarget));
    visual?.addEventListener('click', (e) => open(i, e.currentTarget));
    visual?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open(i, e.currentTarget);
      }
    });
  });
}

export function initProjects({ full, still }) {
  const grid = document.getElementById('projectGrid');
  const cards = [...grid.querySelectorAll('.p-card')];
  const buttons = [...document.querySelectorAll('#projectFilters .filter')];
  const frontendCards = cards.filter((c) => c.dataset.category === 'frontends');

  initPreviewModal(frontendCards);

  const shouldShow = (card, filter) =>
    filter === 'programming' ? card.dataset.category !== 'frontends' : card.dataset.category === filter;

  buttons.forEach((btn) =>
    btn.addEventListener('click', () => {
      const f = btn.dataset.filter;
      buttons.forEach((b) => b.classList.toggle('is-active', b === btn));
      const state = Flip.getState(cards);
      cards.forEach((c) => c.classList.toggle('is-hidden', !shouldShow(c, f)));
      if (still) {
        ScrollTrigger.refresh();
        return;
      }
      gsap.set(cards, { opacity: 1, y: 0, scale: 1 });
      Flip.from(state, {
        duration: 0.62,
        ease: 'power3.inOut',
        absolute: true,
        onEnter: (els) =>
          gsap.fromTo(
            els,
            { opacity: 0, scale: 0.92, y: 18 },
            { opacity: 1, scale: 1, y: 0, duration: 0.55, ease: 'power3.out', stagger: 0.04 },
          ),
        onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.94, duration: 0.3, ease: 'power2.in' }),
        onComplete: () => ScrollTrigger.refresh(),
      });
    }),
  );

  if (still) return;

  const initialCards = cards.filter((c) => !c.classList.contains('is-hidden'));
  gsap.set(initialCards, { opacity: 0, y: 34 });
  ScrollTrigger.batch(initialCards, {
    start: 'top 90%',
    once: true,
    onEnter: (batch) =>
      gsap.to(batch, { opacity: 1, y: 0, duration: 0.78, ease: 'power3.out', stagger: 0.07 }),
  });

  if (!full) return;

  // Delicate, calm light sheen and gentle micro-tilt on hover
  cards.forEach((card) => {
    const inner = card.querySelector('.p-card__inner');
    const rx = gsap.quickTo(inner, 'rotationX', { duration: 0.6, ease: 'power3.out' });
    const ry = gsap.quickTo(inner, 'rotationY', { duration: 0.6, ease: 'power3.out' });
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      rx((0.5 - py) * 5.5);
      ry((px - 0.5) * 6.5);
      inner.style.setProperty('--gx', `${px * 100}%`);
      inner.style.setProperty('--gy', `${py * 100}%`);
    });
    card.addEventListener('pointerleave', () => {
      rx(0);
      ry(0);
    });
  });
}
