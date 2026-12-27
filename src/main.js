import './styles/main.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { Flip } from 'gsap/Flip';

import { mode, isFull, url } from './js/env.js';
import { initSmooth, getLenis } from './js/smooth.js';
import { boundary, getBoundaries } from './js/scenes.js';
import { chapterReveal } from './js/motion.js';
import { vellumPeel } from './js/transitions/vellumPeel.js';
import { apertureDive } from './js/transitions/apertureDive.js';
import { liquidSilk } from './js/transitions/liquidSilk.js';
import { rippleBloom } from './js/transitions/rippleBloom.js';
import { watercolorWash } from './js/transitions/watercolorWash.js';
import { initNav } from './js/ui/nav.js';
import { initLightbox } from './js/ui/lightbox.js';
import { initModal } from './js/ui/modal.js';
import { initCursor } from './js/ui/cursor.js';
import { initHero } from './js/sections/hero.js';
import { initAbout } from './js/sections/about.js';
import { initExperience } from './js/sections/experience.js';
import { initProjects } from './js/sections/projects.js';
import { initGallery } from './js/sections/gallery.js';
import { initSkills } from './js/sections/skills.js';
import { initContact } from './js/sections/contact.js';

gsap.registerPlugin(ScrollTrigger, SplitText, Flip);

const root = document.documentElement;
root.classList.add(`mode-${mode}`);
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

const $ = (id) => document.getElementById(id);

// Graceful local fallback if an external Cloudinary image fails or user is offline.
document.querySelectorAll('img[data-fallback-src]').forEach((img) => {
  img.addEventListener(
    'error',
    () => {
      const fb = url(img.dataset.fallbackSrc);
      if (img.src !== fb) img.src = fb;
    },
    { once: true },
  );
});
const scenes = [...document.querySelectorAll('[data-scene]')];
// Earlier scenes layer above later ones so each fluid transition unveils the next chapter smoothly.
scenes.forEach((s, i) => {
  s.style.zIndex = String(50 - i);
});

const full = isFull;
const still = mode === 'still';

async function preload() {
  const bar = $('loaderBar');
  const portrait = $('hero')?.querySelector('.hero__photo');
  const jobs = [
    document.fonts.ready,
    portrait ? portrait.decode().catch(() => {}) : Promise.resolve(),
  ];
  let done = 0;
  jobs.forEach((j) =>
    j.then(() => {
      if (bar) bar.style.width = `${(++done / jobs.length) * 100}%`;
    }),
  );
  await Promise.race([Promise.all(jobs), new Promise((r) => setTimeout(r, 3200))]);
  if (bar) bar.style.width = '100%';
}

function initLiteDividers() {
  scenes.slice(1).forEach((scene, i) => {
    const div = document.createElement('div');
    div.className = 'lite-divider';
    div.setAttribute('aria-hidden', 'true');
    div.innerHTML = `<span>0${i + 2} · ${scene.dataset.chapter}</span>`;
    scene.before(div);
    gsap.from(div, {
      opacity: 0,
      y: 12,
      duration: 0.65,
      ease: 'power2.out',
      scrollTrigger: { trigger: div, start: 'top 90%', once: true },
    });
  });

  document.querySelectorAll('[data-intro]').forEach((head) => {
    const tl = chapterReveal(head);
    ScrollTrigger.create({
      trigger: head,
      start: 'top 84%',
      once: true,
      onEnter: () => tl.play(),
    });
  });
}

async function boot() {
  await preload();
  if (full) initSmooth();

  const lightbox = initLightbox();
  initModal();

  const opts = { full, still };
  const hero = initHero(opts);
  initAbout(opts);
  initExperience(opts);
  initProjects(opts);
  initGallery({ ...opts, lightbox });
  initSkills(opts);
  initContact(opts);

  if (full) {
    initCursor();
    const [cover, about, experience, projects, design, skills, contact] = scenes;
    boundary(cover, about, vellumPeel({ template: 'tpl-vellum-open' }), { length: 1.9 });
    boundary(
      about,
      experience,
      apertureDive({ panel: $('divePanel'), window: $('diveWindow'), source: $('expTitleCard') }),
      { length: 1.75 },
    );
    boundary(experience, projects, liquidSilk({ kicker: 'Section 04', word: 'Projects' }), { length: 1.85 });
    boundary(projects, design, rippleBloom(), { length: 1.85 });
    boundary(design, skills, watercolorWash(), { length: 1.9 });
    boundary(skills, contact, vellumPeel({ template: 'tpl-vellum-close' }), { length: 1.9 });
  } else if (!still) {
    initLiteDividers();
  }

  initNav(scenes);
  window.scrollTo(0, 0);
  ScrollTrigger.refresh();
  if (import.meta.env.DEV) window.__dbg = { ScrollTrigger, getBoundaries, lenis: getLenis() };

  const loader = $('loader');
  if (still) {
    loader.remove();
    return;
  }

  gsap
    .timeline()
    .to(loader.firstElementChild, { y: -12, opacity: 0, duration: 0.42, ease: 'power2.inOut' })
    .to(loader, { opacity: 0, duration: 0.65, ease: 'power2.inOut' }, '-=0.18')
    .add(() => hero.intro.play(), '-=0.45')
    .add(() => loader.remove());
}

boot();
