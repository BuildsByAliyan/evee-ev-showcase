import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { pageReady } from './transition.js';

/** wrap every word of an element (keeps <em>, <br>) in a mask span */
function splitWords(el) {
  const walk = (node) => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === 3) {
        const frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
          const w = document.createElement('span'); w.className = 'w';
          const i = document.createElement('span'); i.className = 'wi'; i.textContent = part;
          w.appendChild(i); frag.appendChild(w);
        });
        node.replaceChild(frag, child);
      } else if (child.nodeType === 1 && child.tagName !== 'BR') {
        walk(child);
      }
    });
  };
  walk(el);
  return el.querySelectorAll('.wi');
}

export async function initReveal() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;
  if (document.fonts && document.fonts.ready) { try { await document.fonts.ready; } catch {} }

  // headings
  document.querySelectorAll('[data-split]').forEach((el) => {
    const words = splitWords(el);
    el.classList.add('is-split');
    gsap.set(words, { yPercent: 118, rotate: 3 });
    ScrollTrigger.create({
      trigger: el, start: 'top 90%', once: true,
      onEnter: () => pageReady.then(() => gsap.to(words, { yPercent: 0, rotate: 0, duration: 1.15, ease: 'power4.out', stagger: 0.055 }))
    });
  });

  // generic fade-up (batched)
  ScrollTrigger.batch('[data-reveal]', {
    start: 'top 90%', once: true,
    onEnter: (batch) => pageReady.then(() => gsap.to(batch, { opacity: 1, y: 0, duration: 1.1, ease: 'power3.out', stagger: 0.09, overwrite: true }))
  });

  // parallax images
  document.querySelectorAll('[data-parallax]').forEach((el) => {
    const amt = parseFloat(el.dataset.parallax) || 0.12;
    gsap.fromTo(el, { yPercent: -amt * 100 }, {
      yPercent: amt * 100, ease: 'none',
      scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true }
    });
  });

  // count-up numbers
  document.querySelectorAll('[data-count]').forEach((el) => {
    const to = parseFloat(el.dataset.count);
    const o = { v: 0 };
    ScrollTrigger.create({
      trigger: el, start: 'top 92%', once: true,
      onEnter: () => pageReady.then(() => gsap.to(o, {
        v: to, duration: 2.2, ease: 'power3.out',
        onUpdate: () => { el.textContent = Math.round(o.v).toLocaleString('en-US'); }
      }))
    });
  });
}
