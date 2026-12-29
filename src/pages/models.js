import '../styles/pages/models.css';
import { MODELS, MODEL_IDS } from '../data/models.js';
import { SITE, url, money } from '../data/site.js';
import { createBikeSwapper } from '../modules/colour-swap.js';
import { esc, allowedParam } from '../modules/security.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

export function init() {
  const stage = $('[data-stage]');
  const swap = createBikeSwapper(stage);
  let idx = Math.max(0, MODELS.findIndex((m) => m.id === (allowedParam('model', MODEL_IDS) || location.hash.slice(1))));
  let tab = 'features';

  // thumbnails
  const thumbs = $('[data-thumbs]');
  thumbs.innerHTML = MODELS.map((m, i) => `
    <button type="button" class="v-thumb" role="tab" data-i="${i}" aria-selected="false" aria-label="${esc(m.name)}" title="${esc(m.name)}">
      <img src="${esc(url(m.thumb))}" alt="" width="280" height="350" loading="lazy">
    </button>`).join('');
  thumbs.addEventListener('click', (e) => { const b = e.target.closest('.v-thumb'); if (b) select(+b.dataset.i, true); });

  // compare table
  $('[data-cmp]').innerHTML = MODELS.map((m, i) => `
    <tr data-i="${i}" tabindex="0"><th scope="row">${esc(m.name)}</th><td>${esc(m.speed)}</td><td>${esc(m.range)}</td><td>${esc(m.motor.split(' (')[0].split(' ·')[0])}</td><td>${esc(m.charging)}</td><td>${money(m.from)}</td></tr>`).join('');
  const pick = (e) => {
    const tr = e.target.closest('tr[data-i]');
    if (!tr || (e.type === 'keydown' && e.key !== 'Enter')) return;
    select(+tr.dataset.i, true);
    window.scrollTo({ top: $('.viewer').offsetTop - 60, behavior: 'smooth' });
  };
  $('[data-cmp]').addEventListener('click', pick);
  $('[data-cmp]').addEventListener('keydown', pick);

  // tabs
  $('[data-tabs]').addEventListener('click', (e) => {
    const b = e.target.closest('.tab'); if (!b) return;
    tab = b.dataset.t; renderTab();
  });

  function renderTab() {
    const m = MODELS[idx];
    $$('.tab', $('[data-tabs]')).forEach((t) => t.setAttribute('aria-selected', String(t.dataset.t === tab)));
    const body = $('[data-tab-body]');
    if (tab === 'features') body.innerHTML = `<ul class="feat-list">${m.features.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>`;
    else if (tab === 'warranty') body.innerHTML = `<dl class="dl-rows">${m.warranty.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
    else body.innerHTML = `<dl class="dl-rows"><div><dt>Pack</dt><dd>${esc(m.battery)}</dd></div><div><dt>Charging</dt><dd>${esc(m.charging)}</dd></div><div><dt>Range</dt><dd>${esc(m.range)}</dd></div></dl>`;
  }

  function render(animate, dir) {
    const m = MODELS[idx];
    $('[data-name]').textContent = m.name;
    $('[data-tagline]').textContent = m.tagline;
    $('[data-badge]').textContent = `${String(idx + 1).padStart(2, '0')} / ${String(MODELS.length).padStart(2, '0')}`;
    $('[data-prices]').innerHTML = m.prices.map((p) => `<div class="price-row"><span>${esc(p.label)}</span><b>${money(p.value)}</b></div>`).join('');
    $('[data-spec-tiles]').innerHTML = [['Top speed', m.speed], ['Range', m.range], ['Motor', m.motor], ['Charging', m.charging]]
      .map(([k, v], i) => `<div class="spec-tile${i === 2 ? ' wide' : ''}"><span>${k}</span><b>${esc(v)}</b></div>`).join('');
    $$('.v-thumb', thumbs).forEach((t, i) => t.setAttribute('aria-selected', String(i === idx)));
    $$('tr[data-i]', $('[data-cmp]')).forEach((r, i) => r.classList.toggle('is-on', i === idx));
    $('[data-book]').href = `https://wa.me/${SITE.contact.whatsappNumber}?text=${encodeURIComponent(`Hi Evee, I would like to book the ${m.name}.`)}`;
    $('[data-enquire]').href = `./contact.html?topic=pricing&model=${encodeURIComponent(m.id)}`;
    const img = $('[data-bike]');
    img.alt = `${m.name} electric scooter`;
    renderTab();
    renderGallery(m);
    if (animate) swap(m.image, dir);
    else { img.src = url(m.image); img.dataset.src = url(m.image); }
    history.replaceState(null, '', `?model=${m.id}`);
  }

  function select(i, animate) {
    if (i === idx && animate) return;
    const dir = i > idx ? 1 : -1;
    idx = i;
    render(animate, dir);
  }

  const CAPS = ['Front & lights', 'Wheel & brake', 'Seat & rear'];
  const gal = $('[data-gallery]');
  function renderGallery(m) {
    const items = [...m.details.map((src, i) => ({ src, cap: CAPS[i] })), ...(m.gallery || []).map((src, i) => ({ src, cap: `Photo ${i + 1}` }))];
    gal.innerHTML = items.map((it) => `<figure class="g3-item"><img src="${esc(url(it.src))}" alt="${esc(m.name)} — ${esc(it.cap)}" width="800" height="600" loading="lazy"><figcaption>${esc(it.cap)}</figcaption></figure>`).join('');
    $('[data-gallery-title]').textContent = m.name;
  }

  render(false, 1);
}
