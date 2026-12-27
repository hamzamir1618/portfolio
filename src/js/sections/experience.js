// Experience: serene horizontal glide across timeline slides with soft parallax backdrop years.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { docTop } from '../env.js';

export function initExperience({ full, still }) {
  const sec = document.getElementById('experience');
  const track = document.getElementById('expTrack');
  const bar = document.getElementById('expProgress');
  const slides = [...sec.querySelectorAll('.exp-slide--role, .exp-slide--bridge')];

  if (still) return;

  if (!full) {
    slides.forEach((slide) => {
      gsap.from(slide.querySelectorAll('.exp-card, .exp-bridge__inner'), {
        y: 26,
        opacity: 0,
        duration: 0.75,
        ease: 'power3.out',
        scrollTrigger: { trigger: slide, start: 'top 84%', once: true },
      });
    });
    return;
  }

  const extra = () => Math.max(0, track.scrollWidth - innerWidth);
  const size = () => {
    sec.style.height = `${innerHeight + extra()}px`;
  };
  size();
  ScrollTrigger.addEventListener('refreshInit', size);

  const glide = gsap.to(track, {
    x: () => -extra(),
    ease: 'none',
    scrollTrigger: {
      start: () => docTop(sec),
      end: () => docTop(sec) + extra(),
      scrub: true,
      invalidateOnRefresh: true,
      onUpdate: (self) => gsap.set(bar, { scaleX: self.progress }),
    },
  });

  slides.forEach((slide) => {
    const st = {
      containerAnimation: glide,
      trigger: slide,
      start: 'left 82%',
      toggleActions: 'play none none reverse',
    };

    const card = slide.querySelector('.exp-card, .exp-bridge__inner');
    if (card) {
      gsap.from(card, {
        y: 26,
        opacity: 0,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: st,
      });
    }

    const items = slide.querySelectorAll('.exp-card__list li');
    if (items.length) {
      gsap.from(items, {
        x: 18,
        opacity: 0,
        duration: 0.65,
        ease: 'power3.out',
        stagger: 0.08,
        delay: 0.16,
        scrollTrigger: st,
      });
    }

    const year = slide.querySelector('[data-depth]');
    if (year) {
      gsap.fromTo(
        year,
        { xPercent: 18 },
        {
          xPercent: -24,
          ease: 'none',
          scrollTrigger: {
            containerAnimation: glide,
            trigger: slide,
            start: 'left right',
            end: 'right left',
            scrub: true,
          },
        },
      );
    }
  });
}
