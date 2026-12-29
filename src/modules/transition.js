import gsap from 'gsap';

const curtain = () => document.querySelector('[data-curtain]');
let readyResolve;
export const pageReady = new Promise((r) => (readyResolve = r));

export function openCurtain(delay = 0.25) {
  const c = curtain();
  if (!c) { readyResolve(); return Promise.resolve(); }
  c.classList.add('is-open');           // kills the CSS failsafe animation
  gsap.set(c, { yPercent: 0 });
  return new Promise((res) => {
    gsap.to(c, {
      yPercent: -101, delay, duration: 1, ease: 'power4.inOut',
      onStart: () => setTimeout(readyResolve, 450),
      onComplete: res
    });
  });
}

function closeCurtain() {
  const c = curtain();
  if (!c) return Promise.resolve();
  return new Promise((res) => {
    gsap.fromTo(c, { yPercent: 101 }, { yPercent: 0, duration: 0.7, ease: 'power3.inOut', onComplete: res });
  });
}

export function initTransitions() {
  openCurtain();
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a || a.target === '_blank' || a.hasAttribute('download') || e.defaultPrevented) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    let u;
    try { u = new URL(a.href, location.href); } catch { return; }
    if (u.origin !== location.origin) return;
    if (u.pathname === location.pathname) return;                // same page (hash links handled in nav.js)
    if (!/\.html$|\/$/.test(u.pathname)) return;
    e.preventDefault();
    closeCurtain().then(() => { location.href = a.href; });
  });
  // back/forward cache: reopen the curtain
  window.addEventListener('pageshow', (ev) => { if (ev.persisted) openCurtain(0); });
}
