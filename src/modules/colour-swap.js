import gsap from 'gsap';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { url } from '../data/site.js';
gsap.registerPlugin(MotionPathPlugin);

/**
 * Swap the bike photo with a motion-path arc:
 * old bike swoops out to the left, new one arrives along a curve.
 * stage: element that contains <img data-bike> (and optional <img data-reflection>)
 */
export function createBikeSwapper(stage) {
  let busy = false;
  let current = stage.querySelector('[data-bike]');
  const reflection = stage.querySelector('[data-reflection]');

  return async function swap(src, dir = 1) {
    if (busy || !current) return;
    const full = url(src);
    if (current.dataset.src === full) return;
    busy = true;
    // preload first (the clone of a lazy <img> would never load while detached)
    const pre = new Image();
    pre.src = full;
    try { await Promise.race([pre.decode(), new Promise((_, rej) => setTimeout(rej, 5000))]); } catch { /* use it anyway */ }
    const next = current.cloneNode(false);
    next.removeAttribute('fetchpriority');
    next.loading = 'eager';
    next.src = full;
    next.dataset.src = full;
    next.style.position = 'absolute';
    next.style.inset = '0';
    next.style.opacity = '0';
    current.parentElement.appendChild(next);
    const w = stage.offsetWidth;
    const old = current;
    if (reflection) reflection.src = full;
    const tl = gsap.timeline({
      onComplete: () => { old.remove(); next.style.position = ''; next.style.inset = ''; current = next; busy = false; }
    });
    tl.to(old, { motionPath: { path: [{ x: -w * 0.12 * dir, y: -w * 0.05 }, { x: -w * 0.45 * dir, y: w * 0.02 }], curviness: 1.4 }, rotation: -7 * dir, opacity: 0, scale: 0.9, duration: 0.8, ease: 'power3.in' }, 0)
      .fromTo(next, { opacity: 0, scale: 0.9, rotation: 7 * dir }, { motionPath: { path: [{ x: w * 0.45 * dir, y: w * 0.02 }, { x: w * 0.12 * dir, y: -w * 0.05 }, { x: 0, y: 0 }], curviness: 1.4 }, opacity: 1, scale: 1, rotation: 0, duration: 1, ease: 'power3.out' }, 0.22);
  };
}
