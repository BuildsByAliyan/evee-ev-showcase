import '../styles/pages/service.css';
import { SERVICES, STEPS, FAQ } from '../data/services.js';
import { DEALERS, telOf } from '../data/dealers.js';
import { MODELS } from '../data/models.js';
import { initForm, composeActions } from '../modules/forms.js';
import { esc } from '../modules/security.js';

const $ = (s, r = document) => r.querySelector(s);
const PAGE = 9;

const ICONS = {
  shield: '<path d="M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6z"/><path d="M9 12l2 2 4-4"/>',
  door: '<path d="M3 12l9-9 9 9"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
  battery: '<rect x="2" y="7" width="18" height="10" rx="2"/><path d="M22 11v2M6 10v4M10 10v4"/>',
  bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
  disc: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/>',
  light: '<path d="M9 18h6M10 22h4"/><path d="M12 2a7 7 0 00-4 12.7V17h8v-2.3A7 7 0 0012 2z"/>'
};
const svg = (n) => `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ICONS.bolt}</svg>`;

export function init() {
  $('[data-services]').innerHTML = SERVICES.map((s) => `
    <article class="svc card" data-reveal><span class="ico">${svg(s.icon)}</span><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></article>`).join('');
  $('[data-steps]').innerHTML = STEPS.map((s) => `<li class="step" data-reveal><h3>${esc(s.t)}</h3><p>${esc(s.d)}</p></li>`).join('');
  $('[data-faq]').innerHTML = FAQ.map((f) => `<details><summary>${esc(f.q)}<i></i></summary><div class="acc-body">${esc(f.a)}</div></details>`).join('');
  $('[data-warranty]').innerHTML = MODELS.map((m) => `<tr><th scope="row">${esc(m.name)}</th>${m.warranty.map(([, v]) => `<td>${esc(v)}</td>`).join('')}</tr>`).join('');

  dealers();
  requestForm();
}

function dealers() {
  const grid = $('[data-dealers]'), pager = $('[data-pager]'), count = $('[data-result-count]');
  const q = $('[data-q]'), city = $('[data-city]'), only = $('[data-service-only]');
  [...new Set(DEALERS.map((d) => d.city))].sort().forEach((c) => city.insertAdjacentHTML('beforeend', `<option value="${esc(c)}">${esc(c)}</option>`));
  let page = 1;

  const filtered = () => {
    const term = q.value.trim().toLowerCase();
    return DEALERS.filter((d) =>
      (!city.value || d.city === city.value) &&
      (!only.checked || d.service) &&
      (!term || d.name.toLowerCase().includes(term) || d.city.toLowerCase().includes(term)));
  };

  const render = () => {
    const list = filtered();
    const pages = Math.max(1, Math.ceil(list.length / PAGE));
    page = Math.min(page, pages);
    const slice = list.slice((page - 1) * PAGE, page * PAGE);
    count.textContent = `${list.length} ${list.length === 1 ? 'location' : 'locations'}`;
    grid.innerHTML = slice.length ? slice.map((d) => `
      <article class="dealer card">
        ${d.service ? '<span class="badge-svc">Service center</span>' : ''}
        <h3>${esc(d.name)}</h3>
        <span class="city">${esc(d.city)}</span>
        <div class="d-actions">
          <a class="btn btn-glow btn-sm" href="tel:${esc(telOf(d.phone))}">Call ${esc(d.phone)}</a>
          <a class="btn btn-ghost btn-sm" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Evee ${d.name} ${d.city} Pakistan`)}" target="_blank" rel="noopener noreferrer">Directions</a>
        </div>
      </article>`).join('') : '<p class="d-empty">No dealers match your search. Try another city.</p>';
    pager.innerHTML = pages > 1 ? [
      `<button type="button" data-p="${page - 1}" ${page === 1 ? 'disabled' : ''} aria-label="Previous page">←</button>`,
      ...Array.from({ length: pages }, (_, i) => `<button type="button" data-p="${i + 1}" ${i + 1 === page ? 'aria-current="page"' : ''}>${i + 1}</button>`),
      `<button type="button" data-p="${page + 1}" ${page === pages ? 'disabled' : ''} aria-label="Next page">→</button>`
    ].join('') : '';
  };
  pager.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-p]'); if (!b || b.disabled) return;
    page = +b.dataset.p; render();
    $('#dealers').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  [q, city, only].forEach((el) => el.addEventListener('input', () => { page = 1; render(); }));
  render();
}

function requestForm() {
  const m = $('[data-model-select]');
  MODELS.forEach((x) => m.insertAdjacentHTML('beforeend', `<option value="${esc(x.name)}">${esc(x.name)}</option>`));
  const s = $('[data-service-select]');
  SERVICES.forEach((x) => s.insertAdjacentHTML('beforeend', `<option value="${esc(x.title)}">${esc(x.title)}</option>`));
  initForm($('[data-booking-form]'), {
    success: (d, ok) => {
      $('[data-booking-summary]', ok).textContent = `Thanks ${d.name.split(' ')[0]} — your request for “${d.service}” (${d.model}, ${d.city}) is ready. Send it to Evee below.`;
      composeActions(ok, 'Service request — Evee', [`Name: ${d.name}`, `Phone: ${d.phone}`, `Model: ${d.model}`, `Service: ${d.service}`, `City: ${d.city}`, d.notes && `Notes: ${d.notes}`]);
    }
  });
}
