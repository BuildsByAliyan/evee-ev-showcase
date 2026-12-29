import '../styles/pages/deals.css';
import { PERKS } from '../data/deals.js';
import { MODELS } from '../data/models.js';
import { SITE, url, money } from '../data/site.js';
import { esc, safeHref } from '../modules/security.js';

const $ = (s, r = document) => r.querySelector(s);

export function init() {
  $('[data-perks]').innerHTML = PERKS.map((p) => `<div class="perk" data-reveal><b>${esc(p.t)}</b><p>${esc(p.d)}</p></div>`).join('');

  $('[data-guide]').innerHTML = MODELS.map((m) => `
    <article class="gcard" data-reveal>
      <div class="gcard-img"><img src="${esc(url(m.thumb))}" alt="${esc(m.name)}" width="560" height="700" loading="lazy"></div>
      <div class="gcard-body">
        <h3>${esc(m.name)}</h3>
        ${m.prices.map((p) => `<div class="gprice"><span>${esc(p.label)}</span><b>${money(p.value)}</b></div>`).join('')}
        <a class="btn btn-sm" href="https://wa.me/${SITE.contact.whatsappNumber}?text=${encodeURIComponent(`Hi Evee, I would like to book the ${m.name}.`)}" target="_blank" rel="noopener noreferrer">Book on WhatsApp</a>
      </div>
    </article>`).join('');

  $('[data-social]').innerHTML = [...SITE.social, { name: 'WhatsApp', href: SITE.contact.whatsappLink }]
    .map((s) => `<a href="${esc(safeHref(s.href))}" target="_blank" rel="noopener noreferrer">${esc(s.name)}</a>`).join('');

  calculator();
}

function calculator() {
  const model = $('[data-model]'), variant = $('[data-variant]');
  const down = $('[data-down]'), rate = $('[data-rate]'), months = $('[data-months]');
  let plan = 18;
  model.innerHTML = MODELS.map((m, i) => `<option value="${i}">${esc(m.name)}</option>`).join('');
  const fillVariants = () => {
    const m = MODELS[+model.value];
    variant.innerHTML = m.prices.map((p, i) => `<option value="${p.value}" data-i="${i}">${esc(p.label)} — ${money(p.value)}</option>`).join('');
  };
  const paint = (el) => el.style.setProperty('--p', ((el.value - el.min) / (el.max - el.min)) * 100 + '%');
  const calc = () => {
    const P = +variant.value || 0, dp = +down.value / 100, r = +rate.value / 100;
    const downAmt = P * dp, fin = P - downAmt;
    const total = fin * (1 + r * (plan / 12));
    $('[data-out-down]').textContent = `${down.value}% · ${money(downAmt)}`;
    $('[data-out-rate]').textContent = rate.value + '%';
    $('[data-monthly]').textContent = money(total / plan);
    $('[data-r-price]').textContent = money(P);
    $('[data-r-down]').textContent = money(downAmt);
    $('[data-r-fin]').textContent = money(fin);
    $('[data-r-total]').textContent = money(total + downAmt);
    const m = MODELS[+model.value];
    $('[data-plan-cta]').href = `./contact.html?topic=instalment&model=${encodeURIComponent(m.id)}&plan=${plan}`;
    [down, rate].forEach(paint);
  };
  model.addEventListener('change', () => { fillVariants(); calc(); });
  [variant, down, rate].forEach((el) => el.addEventListener('input', calc));
  months.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    months.querySelectorAll('button').forEach((x) => x.setAttribute('aria-checked', String(x === b)));
    plan = +b.dataset.v; calc();
  });
  fillVariants(); calc();
}
