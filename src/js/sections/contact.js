// Contact: sunlit closing section with fluid cursor softness ripple and calm reveals.
import { gsap } from 'gsap';
import { splitChars, proximityWeight } from '../motion.js';

export function initContact({ full, still }) {
  const sec = document.getElementById('contact');
  if (still) return;

  const title = document.getElementById('contactTitle');
  const chars = splitChars(title);

  if (full) {
    proximityWeight(title, chars, { radius: 280, restWght: 500, nearWght: 680 });
  }

  sec.querySelectorAll('.orb').forEach((orb, i) => {
    gsap.to(orb, {
      x: i === 0 ? 22 : -22,
      y: i === 0 ? 18 : -18,
      duration: 10 + i * 2,
      ease: 'sine.inOut',
      repeat: -1,
      yoyo: true,
    });
  });

  gsap.from(sec.querySelectorAll('.contact-list li, .contact__cta-card'), {
    y: 26,
    opacity: 0,
    duration: 0.78,
    ease: 'power3.out',
    stagger: 0.08,
    scrollTrigger: { trigger: sec.querySelector('.contact__grid'), start: 'top 88%', once: true },
  });
}
