import { SITE } from '../data/site.js';
import { esc, safeHref } from './security.js';

/** fill dynamic bits of the shared header/footer */
export function initLayout() {
  document.querySelectorAll('[data-year]').forEach((n) => (n.textContent = new Date().getFullYear()));
  const c = SITE.contact;
  const box = document.querySelector('[data-footer-contact]');
  if (box) {
    box.insertAdjacentHTML('beforeend', `
      <a href="mailto:${esc(c.email)}">${esc(c.email)}</a>
      <a href="tel:${esc(c.salesTel)}">Sales: ${esc(c.salesPhone)}</a>
      <a href="tel:${esc(c.helplineTel)}">Helpline: ${esc(c.helpline)}</a>
      <span>${esc(SITE.hours)}</span>
      <span>${c.addressLines.map(esc).join(' ')}</span>`);
  }
  const soc = document.querySelector('[data-footer-social]');
  if (soc) soc.innerHTML = SITE.social.map((s) => `<a href="${esc(safeHref(s.href))}" target="_blank" rel="noopener noreferrer">${esc(s.name)}</a>`).join('');
}
