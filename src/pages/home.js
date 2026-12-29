import '../styles/pages/home.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { MODELS, LOWEST_PRICE } from '../data/models.js';
import { ANATOMY } from '../data/anatomy.js';
import { esc } from '../modules/security.js';
import { url } from '../data/site.js';
import { pageReady } from '../modules/transition.js';

gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);

export function init() {
  heroStage();
  journey();
  anatomy();
  features();
  modelsStrip();
  stats();
}

/* ------------------------------------------------------------------ HERO */
function heroStage() {
  const stage = $('[data-stage]');
  if (!stage) return;
  const bike = $('.hero-bike', stage);
  const reflection = $('.hero-reflection', stage);
  const glow = $('.stage-glow', stage);
  const chips = $$('.chip', stage);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // bike drops in once the page curtain opens
  gsap.set([bike, reflection, ...chips], { opacity: 0 });
  gsap.set(bike, { y: -160, rotation: -5 });
  pageReady.then(() => {
    gsap.to(bike, { y: 0, rotation: 0, opacity: 1, duration: 1.6, ease: 'power4.out', delay: 0.1 });
    gsap.to(reflection, { opacity: 0.32, duration: 1.4, delay: 0.7 });
    gsap.fromTo(glow, { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 0.8, duration: 1.8, ease: 'power3.out' });
    gsap.to(chips, { opacity: 1, duration: 1, delay: 1.1, stagger: 0.15 });
  });

  // orbiting spec chips on a motion path
  const orbit = $('#orbit-path', stage);
  if (orbit && !reduce) {
    chips.forEach((chip, i) => {
      gsap.to(chip, {
        motionPath: { path: orbit, align: orbit, alignOrigin: [0.5, 0.5], start: i / chips.length, end: i / chips.length + 1 },
        duration: 30, repeat: -1, ease: 'none'
      });
    });
  } else {
    chips.forEach((c, i) => gsap.set(c, { x: i * 40, y: 20 + i * 70 }));
  }

  // touchable: pointer tilt + drag (a plain click still opens the Models page)
  let dragged = false;
  if (!reduce && matchMedia('(hover: hover)').matches) {
    const rx = gsap.quickTo(bike, 'rotationY', { duration: 0.8, ease: 'power3' });
    const ry = gsap.quickTo(bike, 'rotationX', { duration: 0.8, ease: 'power3' });
    gsap.set(bike, { transformPerspective: 1100 });
    stage.addEventListener('pointermove', (e) => {
      const r = stage.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      rx(nx * 16); ry(-ny * 8);
    });
    stage.addEventListener('pointerleave', () => { rx(0); ry(0); });
  }
  let startX = 0, startY = 0, down = false;
  const dx = gsap.quickTo(bike, 'x', { duration: 0.5, ease: 'power3' });
  stage.addEventListener('pointerdown', (e) => { down = true; dragged = false; startX = e.clientX; startY = e.clientY; });
  window.addEventListener('pointermove', (e) => {
    if (!down) return;
    const mx = e.clientX - startX;
    if (Math.abs(mx) > 8 || Math.abs(e.clientY - startY) > 8) dragged = true;
    if (dragged) dx(clamp(mx, -140, 140) * 0.6);
  });
  window.addEventListener('pointerup', () => { down = false; dx(0); });
  bike.addEventListener('click', (e) => { if (dragged) { e.preventDefault(); dragged = false; } });

  // leaving the hero: bike eases down and back, background word drifts
  ScrollTrigger.create({
    trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true,
    animation: gsap.timeline().to('.hero-stage', { y: 90, scale: 0.94, ease: 'none' }, 0).to('.hero-bgword', { yPercent: 18, ease: 'none' }, 0)
  });
}

/* --------------------------------------------------------------- JOURNEY */
function journey() {
  const sec = $('[data-journey]');
  if (!sec) return;
  const bike = $('.journey-bike', sec);
  const path = $('#journey-path', sec);
  const fill = $('#journey-fill', sec);
  const steps = $$('.j-step', sec);
  const dots = $$('.journey-dots i', sec);
  const len = fill.getTotalLength();
  fill.style.strokeDasharray = len;
  fill.style.strokeDashoffset = len;

  let last = -1;
  const setStep = (p) => {
    const i = Math.min(steps.length - 1, Math.floor(p * steps.length));
    if (i === last) return;
    last = i;
    steps.forEach((s, k) => s.classList.toggle('is-on', k === i));
    dots.forEach((d, k) => d.classList.toggle('is-on', k === i));
  };

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: sec, start: 'top top', end: 'bottom bottom', scrub: 0.8, onUpdate: (s) => setStep(s.progress) }
  });
  gsap.set(bike, { transformOrigin: '50% 60%', transformPerspective: 900 });
  // the scooter drives down the page toward you: small & far -> big & near, turning at the bends
  tl.to(bike, { motionPath: { path, align: path, alignOrigin: [0.5, 0.6], start: 0, end: 1 }, duration: 1 }, 0)
    .to(fill, { strokeDashoffset: 0, duration: 1 }, 0)
    .to(bike, {
      keyframes: {
        '0%': { scale: 0.32, rotationY: 0, rotation: -6 },
        '28%': { scale: 0.62, rotationY: 0, rotation: 4 },
        '40%': { scale: 0.7, rotationY: 180, rotation: 0, ease: 'power2.inOut' },
        '60%': { scale: 0.86, rotationY: 180, rotation: -5 },
        '72%': { scale: 0.98, rotationY: 0, rotation: 0, ease: 'power2.inOut' },
        '100%': { scale: 1.22, rotationY: 0, rotation: 3 },
        easeEach: 'none'
      },
      duration: 1
    }, 0);
  setStep(0);
}

/* ------------------------------------------------------ ANATOMY (camera) */
function catmullToPath(points) {
  const p = points;
  let d = `M ${p[0][0]} ${p[0][1]}`;
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[Math.max(0, i - 1)], p1 = p[i], p2 = p[i + 1], p3 = p[Math.min(p.length - 1, i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C ${c1[0]} ${c1[1]}, ${c2[0]} ${c2[1]}, ${p2[0]} ${p2[1]}`;
  }
  return d;
}

function anatomy() {
  const sec = $('[data-anatomy]');
  if (!sec) return;
  const imgBox = $('[data-anatomy-img]', sec);
  const img = $('img', imgBox);
  const card = $('[data-anatomy-card]', sec);
  const rail = $('[data-anatomy-rail]', sec);
  const tag = $('.a-tag', card), title = $('.a-title', card), text = $('.a-text', card);
  const aspect = 2400 / 1340;

  // stations: overview first, then each stop
  const stations = [{ x: 0.5, y: 0.5, zoom: 1, overview: true }, ...ANATOMY];
  const M = stations.length;
  const raw = MotionPathPlugin.getRawPath(catmullToPath(stations.map((s) => [s.x * 1000, s.y * 1000])));
  MotionPathPlugin.cacheRawPathMeasurements(raw);

  // path progress for every station (nearest sample, monotonic)
  const probs = [];
  let from = 0;
  stations.forEach((s, i) => {
    if (i === 0) { probs.push(0); return; }
    let best = from, bd = Infinity;
    for (let k = 0; k <= 3000; k++) {
      const pr = from + (1 - from) * (k / 3000);
      const pos = MotionPathPlugin.getPositionOnPath(raw, pr);
      const d = (pos.x - s.x * 1000) ** 2 + (pos.y - s.y * 1000) ** 2;
      if (d < bd) { bd = d; best = pr; }
    }
    probs.push(best);
    from = best;
  });
  probs[M - 1] = 1;

  // dots + rail
  const dots = ANATOMY.map((s) => {
    const d = document.createElement('span');
    d.className = 'a-dot';
    d.style.left = s.x * 100 + '%';
    d.style.top = s.y * 100 + '%';
    imgBox.appendChild(d);
    return d;
  });
  const railDots = ANATOMY.map(() => rail.appendChild(document.createElement('i')));

  let vw = 0, vh = 0, W0 = 0, H0 = 0, mobile = false;
  const measure = () => {
    vw = innerWidth; vh = innerHeight;
    mobile = vw < 900;
    W0 = Math.max(vw, vh * aspect);
    H0 = W0 / aspect;
    imgBox.style.width = W0 + 'px';
    sec.style.height = M * (mobile ? 90 : 95) + 'svh';
  };
  measure();

  let activeIdx = -1;
  const setActive = (k) => {   // k = station index (>=1 for stops)
    const idx = k - 1;
    if (idx === activeIdx) return;
    activeIdx = idx;
    dots.forEach((d, i) => d.classList.toggle('is-on', i === idx));
    railDots.forEach((d, i) => d.classList.toggle('is-on', i === idx));
    if (idx < 0) { gsap.to(card, { opacity: 0, y: 20, duration: 0.4 }); return; }
    const s = ANATOMY[idx];
    gsap.timeline()
      .to(card, { opacity: 0, y: 16, duration: 0.18 })
      .add(() => { tag.textContent = s.tag; title.textContent = s.title; text.textContent = s.text; })
      .to(card, { opacity: 1, y: 0, duration: 0.55, ease: 'power3.out' });
  };

  const render = (u) => {
    // each station: dwell window, then travel to the next along the path
    const slot = 1 / (M - 1);
    const dwell = slot * 0.3;
    let k = clamp(Math.floor(u / slot), 0, M - 2);
    const local = u - k * slot;
    let t = 0;
    if (local > dwell && local < slot - dwell) t = smooth((local - dwell) / (slot - 2 * dwell));
    else if (local >= slot - dwell) t = 1;
    const a = stations[k], b = stations[k + 1];
    const pr = lerp(probs[k], probs[k + 1], t);
    const pos = MotionPathPlugin.getPositionOnPath(raw, pr);
    const zoom = lerp(a.zoom, b.zoom, t);
    const near = t < 0.5 ? k : k + 1;
    setActive(near);

    const focusX = mobile ? vw * 0.5 : vw * 0.36;
    const focusY = mobile ? vh * 0.36 : vh * 0.5;
    const cx = pos.x / 1000, cy = pos.y / 1000;
    let tx = focusX - cx * W0 * zoom;
    let ty = focusY - cy * H0 * zoom;
    tx = clamp(tx, vw - W0 * zoom, 0);
    ty = clamp(ty, vh - H0 * zoom, 0);
    imgBox.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${zoom.toFixed(4)})`;
    imgBox.style.setProperty('--inv', (1 / zoom).toFixed(4));
  };

  ScrollTrigger.create({
    trigger: sec, start: 'top top', end: 'bottom bottom', scrub: true,
    onUpdate: (s) => render(s.progress),
    onRefresh: (s) => { measure(); render(s.progress); }
  });
  render(0);
  setActive(0);
  window.addEventListener('resize', () => { measure(); });
}

/* -------------------------------------------------------------- FEATURES */
function features() {
  const wheel = $('[data-wheel]');
  if (wheel) {
    gsap.to(wheel, { rotation: 540, ease: 'none', scrollTrigger: { trigger: '.f-wheel', start: 'top bottom', end: 'bottom top', scrub: true } });
  }
}

/* ---------------------------------------------------------- MODELS STRIP */
function modelsStrip() {
  const box = $('[data-model-strip]');
  if (!box) return;
  box.innerHTML = MODELS.map((m) => `
    <a class="mcard" href="./models.html?model=${esc(m.id)}" data-cursor="View">
      <div class="mcard-img"><img src="${esc(url(m.thumb))}" alt="${esc(m.name)} electric scooter" width="560" height="700" loading="lazy"></div>
      <div class="mcard-body">
        <h3>${esc(m.name)}</h3>
        <span class="mcard-price">From <b>Rs ${m.from.toLocaleString('en-US')}</b></span>
        <div class="mcard-chips"><span>${esc(m.range)}</span><span>${esc(m.speed)}</span></div>
      </div>
    </a>`).join('');
}

/* ----------------------------------------------------------------- STATS */
function stats() {
  const grid = $('[data-stats]');
  if (!grid) return;
  const tiles = [
    { v: MODELS.length, u: '', l: 'Scooter models', pre: '' },
    { v: 120, u: 'KM', l: 'Max range per charge', pre: '' },
    { v: 24, u: 'MO', l: 'Motor warranty', pre: '' },
    { v: LOWEST_PRICE, u: '', l: 'Prices start from', pre: 'Rs' }
  ];
  grid.innerHTML = tiles.map((t) => `
    <div class="stat card" data-reveal>
      <b>${t.pre ? `<small class="pre">${t.pre}</small>` : ''}<span data-count="${t.v}">0</span>${t.u ? `<small>${t.u}</small>` : ''}</b>
      <span class="l">${t.l}</span>
    </div>`).join('');
}
