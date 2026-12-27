// Calm Résumé download chooser modal.
import { gsap } from 'gsap';
import { lockScroll } from '../smooth.js';

export function initModal() {
  const modal = document.getElementById('resumeModal');
  const card = modal.querySelector('.modal__card');
  const options = modal.querySelectorAll('.modal__option');
  let opener = null;

  const open = (e) => {
    opener = e.currentTarget;
    modal.hidden = false;
    lockScroll(true);
    gsap.fromTo(modal, { opacity: 0 }, { opacity: 1, duration: 0.32, ease: 'power2.out' });
    gsap.fromTo(card, { scale: 0.94, y: 20, opacity: 0 }, { scale: 1, y: 0, opacity: 1, duration: 0.48, ease: 'power3.out' });
    gsap.fromTo(options, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: 'power3.out', stagger: 0.07, delay: 0.14 });
    options[0]?.focus({ preventScroll: true });
  };

  const close = () => {
    if (modal.hidden) return;
    gsap.to(card, { scale: 0.96, y: 12, opacity: 0, duration: 0.24, ease: 'power2.in' });
    gsap.to(modal, {
      opacity: 0,
      duration: 0.28,
      onComplete: () => {
        modal.hidden = true;
        gsap.set(card, { clearProps: 'opacity,transform' });
        lockScroll(false);
        opener?.focus({ preventScroll: true });
      },
    });
  };

  document.getElementById('resumeNavBtn')?.addEventListener('click', open);
  document.getElementById('resumeFooterBtn')?.addEventListener('click', open);
  document.getElementById('modalClose')?.addEventListener('click', close);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) close();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close();
  });
}
