import '../styles/pages/contact.css';
import { SITE } from '../data/site.js';
import { FAQ } from '../data/services.js';
import { MODELS, MODEL_IDS } from '../data/models.js';
import { initForm, composeActions } from '../modules/forms.js';
import { esc, safeHref, allowedParam } from '../modules/security.js';

const I = {
  phone: '<path d="M22 16.9v3a2 2 0 01-2.2 2 19.8 19.8 0 01-8.6-3.1 19.5 19.5 0 01-6-6A19.8 19.8 0 012.1 4.2 2 2 0 014.1 2h3a2 2 0 012 1.7c.1 1 .4 1.9.7 2.8a2 2 0 01-.5 2.1L8.1 9.9a16 16 0 006 6l1.3-1.3a2 2 0 012.1-.4c.9.3 1.8.6 2.8.7a2 2 0 011.7 2z"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="3"/><path d="M22 7l-10 6L2 7"/>',
  chat: '<path d="M21 11.5a8.4 8.4 0 01-12.3 7.4L3 21l1.9-5.4A8.5 8.5 0 1121 11.5z"/>',
  pin: '<path d="M12 22s7-6.2 7-12a7 7 0 10-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  headset: '<path d="M4 14v-2a8 8 0 0116 0v2"/><rect x="2" y="14" width="4" height="6" rx="1.5"/><rect x="18" y="14" width="4" height="6" rx="1.5"/>'
};
const ico = (n) => `<span class="ico"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg></span>`;
const TOPICS = ['test-ride', 'pricing', 'instalment', 'dealer', 'service', 'other'];

export function init() {
  const c = SITE.contact;
  const rows = [
    ['mail', 'Sales email', `<a href="mailto:${esc(c.email)}">${esc(c.email)}</a>`],
    ['phone', 'Sales', `<a href="tel:${esc(c.salesTel)}">${esc(c.salesPhone)}</a>`],
    ['headset', 'Customer support helpline', `<a href="tel:${esc(c.helplineTel)}">${esc(c.helpline)}</a>`],
    ['chat', 'WhatsApp', `<a href="${esc(safeHref(c.whatsappLink))}" target="_blank" rel="noopener noreferrer">Chat with sales</a>`],
    ['clock', 'Operating hours', `<span>${esc(SITE.hours)}</span>`],
    ['pin', 'Manufacturing unit', `<span>${c.addressLines.map(esc).join('<br>')}</span>`]
  ];
  document.querySelector('[data-contact-cards]').innerHTML = rows.map(([i, l, v]) =>
    `<div class="info card" data-reveal>${ico(i)}<div><span class="mono">${l}</span><b>${v}</b></div></div>`).join('');
  document.querySelector('[data-social]').innerHTML = SITE.social.map((s) =>
    `<a href="${esc(safeHref(s.href))}" target="_blank" rel="noopener noreferrer">${esc(s.name)}</a>`).join('');
  document.querySelector('[data-faq]').innerHTML = FAQ.map((f) => `<details><summary>${esc(f.q)}<i></i></summary><div class="acc-body">${esc(f.a)}</div></details>`).join('');

  // prefill from a validated query string (?topic=&model=&plan=) — values are allow-listed, never injected as HTML
  const topic = allowedParam('topic', TOPICS);
  if (topic) document.getElementById('c-topic').value = topic;
  const model = allowedParam('model', MODEL_IDS);
  const plan = allowedParam('plan', ['6', '12', '18', '24']);
  const bits = [];
  if (model) bits.push(`I'm interested in the ${MODELS.find((m) => m.id === model).name}.`);
  if (plan) bits.push(`I'm looking at a ${plan}-month instalment plan.`);
  if (bits.length) document.getElementById('c-msg').value = bits.join(' ') + ' ';

  initForm(document.querySelector('[data-contact-form]'), {
    success: (d, ok) => {
      ok.querySelector('[data-contact-summary]').textContent = `Thank you, ${d.name.split(' ')[0]} — your message is ready. Send it to the Evee team below.`;
      composeActions(ok, `Enquiry — ${d.topic}`, [`Name: ${d.name}`, `Phone: ${d.phone}`, d.email && `Email: ${d.email}`, `Topic: ${d.topic}`, '', d.message]);
    }
  });
}
