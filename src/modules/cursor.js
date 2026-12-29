import gsap from 'gsap';

export function initCursor() {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const el = document.createElement('div');
  el.className = 'cursor';
  el.innerHTML = '<div class="cursor-ring"><span></span></div><div class="cursor-dot"></div>';
  document.body.appendChild(el);
  document.documentElement.classList.add('has-cursor');
  const ring = el.querySelector('.cursor-ring');
  const dot = el.querySelector('.cursor-dot');
  const label = ring.querySelector('span');
  const rx = gsap.quickTo(ring, 'x', { duration: 0.45, ease: 'power3' });
  const ry = gsap.quickTo(ring, 'y', { duration: 0.45, ease: 'power3' });
  const dx = gsap.quickTo(dot, 'x', { duration: 0.1 });
  const dy = gsap.quickTo(dot, 'y', { duration: 0.1 });
  window.addEventListener('pointermove', (e) => { el.classList.add('is-active'); rx(e.clientX); ry(e.clientY); dx(e.clientX); dy(e.clientY); });
  document.addEventListener('pointerover', (e) => {
    const t = e.target.closest('[data-cursor], a, button');
    if (t && t.dataset.cursor) { label.textContent = t.dataset.cursor; el.classList.add('is-link'); }
    else el.classList.remove('is-link');
  });
  document.addEventListener('pointerleave', () => el.classList.remove('is-link'));
}
