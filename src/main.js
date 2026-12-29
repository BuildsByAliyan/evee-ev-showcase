import '@fontsource-variable/inter';
import '@fontsource-variable/syne';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/500.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/components.css';
import './styles/pages/shared.css';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';

import { initSmoothScroll } from './modules/smooth-scroll.js';
import { initTransitions } from './modules/transition.js';
import { initNav } from './modules/nav.js';
import { initCursor } from './modules/cursor.js';
import { initSpotlight, initMagnetic } from './modules/interactions.js';
import { initReveal } from './modules/reveal.js';
import { frameBuster } from './modules/security.js';
import { initLayout } from './modules/layout.js';

gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);
ScrollTrigger.config({ ignoreMobileResize: true });

const pages = {
  home: () => import('./pages/home.js'),
  models: () => import('./pages/models.js'),
  about: () => import('./pages/about.js'),
  service: () => import('./pages/service.js'),
  deals: () => import('./pages/deals.js'),
  contact: () => import('./pages/contact.js')
};

async function boot() {
  try {
    await start();
  } catch (err) {
    console.error('[evee] boot failed:', err);
    document.documentElement.classList.add('no-anim');
    const c = document.querySelector('[data-curtain]');
    if (c) c.classList.add('is-open');
  }
}

async function start() {
  frameBuster();
  initLayout();
  initSmoothScroll();
  initNav();
  initCursor();
  initSpotlight();
  initMagnetic();

  const page = document.body.dataset.page;
  try {
    if (pages[page]) {
      const mod = await pages[page]();
      mod.init && mod.init();
    }
  } catch (err) {
    console.error('[evee] page init failed:', err);
  }

  await initReveal();
  initTransitions();
  window.addEventListener('load', () => ScrollTrigger.refresh());
  // images change layout height — refresh once more after they decode
  setTimeout(() => ScrollTrigger.refresh(), 1200);
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
