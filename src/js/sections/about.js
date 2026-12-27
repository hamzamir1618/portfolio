// About: fluid Developer ⇄ Designer word morph, gentle editorial paragraph reveals,
// smooth metric counters, and subtle rise of the aperture portal.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { morphWords, countUp } from '../motion.js';

export function initAbout({ still }) {
  const about = document.getElementById('about');
  if (still) return;

  const morph = morphWords(document.getElementById('aboutMorph'));
  ScrollTrigger.create({
    trigger: about,
    start: 'top 65%',
    end: 'bottom top',
    onToggle: (self) => (self.isActive ? morph.start() : morph.stop()),
  });

  about.querySelectorAll('[data-reveal-text]').forEach((el) => {
    gsap.from(el, {
      y: 22,
      opacity: 0,
      duration: 0.85,
      ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 86%', once: true },
    });
  });

  about.querySelectorAll('[data-count]').forEach((el) => {
    const tw = countUp(el);
    ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: () => tw.play() });
  });

  const blocks = about.querySelectorAll('.metric, .about__note');
  gsap.set(blocks, { opacity: 0, y: 26 });
  ScrollTrigger.batch(blocks, {
    start: 'top 88%',
    once: true,
    onEnter: (batch) =>
      gsap.to(batch, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.1 }),
  });

  const aperture = about.querySelector('.aperture');
  if (aperture) {
    gsap.from(aperture, {
      y: 34,
      opacity: 0,
      scale: 0.96,
      duration: 0.95,
      ease: 'power3.out',
      clearProps: 'transform',
      scrollTrigger: { trigger: aperture, start: 'top 86%', once: true },
    });
  }
}
