import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);
gsap.defaults({ duration: 0.75, ease: 'power2.out' });

/**
 * Fade-up reveal tied to ScrollTrigger (`once: true`, `start: 'top 80%'`).
 */
export function revealOnScroll(targets, trigger, options = {}) {
  if (!targets || !trigger) return null;
  const { stagger, duration = 0.75, y = 22, ease = 'power2.out', start = 'top 80%' } = options;

  return gsap.from(targets, {
    y,
    autoAlpha: 0,
    duration,
    ease,
    ...(stagger !== undefined ? { stagger } : {}),
    clearProps: 'transform,visibility',
    scrollTrigger: {
      trigger,
      start,
      once: true,
    },
  });
}

/**
 * Apply subtle scrubbed vertical parallax to dithered images marked with [data-parallax-frame].
 */
export function applySubtleParallax(scopeEl) {
  if (!scopeEl) return [];
  const frames = scopeEl.querySelectorAll('[data-parallax-frame]');
  const tweens = [];

  frames.forEach((frame) => {
    const img = frame.querySelector('[data-parallax-img]');
    if (!img) return;
    const tween = gsap.fromTo(
      img,
      { yPercent: -3, scale: 1.06 },
      {
        yPercent: 3,
        scale: 1.06,
        ease: 'none',
        scrollTrigger: {
          trigger: frame,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.6,
        },
      }
    );
    tweens.push(tween);
  });

  return tweens;
}

export { gsap, ScrollTrigger, SplitText, useGSAP };
