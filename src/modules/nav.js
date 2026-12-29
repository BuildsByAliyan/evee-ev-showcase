import gsap from 'gsap';
import { lenis, scrollToTarget } from './smooth-scroll.js';

export function initNav() {
  const page = document.body.dataset.page;
  const header = document.querySelector('[data-header]');
  const pill = document.querySelector('[data-nav]');
  const indicator = pill && pill.querySelector('.nav-indicator');
  const links = pill ? [...pill.querySelectorAll('[data-nav-link]')] : [];

  document.querySelectorAll('[data-nav-link]').forEach((a) => {
    if (a.dataset.navLink === page) { a.classList.add('is-active'); a.setAttribute('aria-current', 'page'); }
  });

  // sliding gradient indicator (follows hover, returns to active page)
  const active = links.find((a) => a.dataset.navLink === page) || null;
  const moveTo = (a) => {
    if (!indicator || !a) { indicator && indicator.classList.remove('is-ready'); return; }
    indicator.style.width = a.offsetWidth + 'px';
    indicator.style.transform = `translateX(${a.offsetLeft}px)`;
    indicator.classList.add('is-ready');
  };
  if (indicator) {
    links.forEach((a) => {
      a.addEventListener('pointerenter', () => moveTo(a));
      a.addEventListener('focus', () => moveTo(a));
    });
    pill.addEventListener('pointerleave', () => moveTo(active));
    const place = () => moveTo(active);
    place();
    window.addEventListener('resize', place);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
  }

  // header state on scroll
  const onScroll = () => header && header.classList.toggle('is-scrolled', window.scrollY > 24);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // mobile menu
  const burger = document.querySelector('[data-burger]');
  const menu = document.querySelector('[data-mobile-menu]');
  const setMenu = (open) => {
    if (!burger || !menu) return;
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', String(!open));
    document.documentElement.classList.toggle('menu-open', open);
    if (lenis) open ? lenis.stop() : lenis.start();
    else document.body.style.overflow = open ? 'hidden' : '';
    if (open) gsap.fromTo(menu.querySelectorAll('nav a, .btn'), { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, stagger: 0.06, ease: 'power3.out', delay: 0.25 });
  };
  if (burger) burger.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
  menu && menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));

  // same-page anchors -> smooth scroll
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a) return;
    let u;
    try { u = new URL(a.href, location.href); } catch { return; }
    if (u.origin !== location.origin || u.pathname !== location.pathname || !u.hash || u.hash === '#') return;
    const target = document.querySelector(u.hash);
    if (!target) return;
    e.preventDefault();
    scrollToTarget(target);
    history.pushState(null, '', u.hash);
  });

  // landing on /page.html#section
  if (location.hash) {
    const t = document.querySelector(location.hash);
    if (t) setTimeout(() => scrollToTarget(t, { immediate: !lenis }), 1300);
  }
}
