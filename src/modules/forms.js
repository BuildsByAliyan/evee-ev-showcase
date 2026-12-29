import { cleanText, throttle } from './security.js';
import { SITE } from '../data/site.js';

let toastTimer;
export function toast(msg) {
  const t = document.querySelector('[data-toast]');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('is-show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('is-show'), 3800);
}

const MSG = {
  required: 'This field is required.',
  email: 'Please enter a valid email address.',
  tel: 'Please enter a valid phone number.'
};

function validateField(field) {
  const input = field.querySelector('input, select, textarea');
  if (!input) return true;
  const val = input.value.trim();
  let msg = '';
  if (input.required && !val) msg = input.dataset.error || MSG.required;
  else if (val && input.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val)) msg = MSG.email;
  else if (val && input.type === 'tel' && !/^[+\d][\d\s\-()]{6,}$/.test(val)) msg = MSG.tel;
  const err = field.querySelector('.err');
  field.classList.toggle('has-error', !!msg);
  if (err) err.textContent = msg;
  input.setAttribute('aria-invalid', msg ? 'true' : 'false');
  return !msg;
}

/** Frontend-only form: validates, then shows a success state (no network request). */
export function initForm(form, { success } = {}) {
  if (!form) return;
  form.setAttribute('novalidate', '');
  const born = performance.now();                              // humans need a few seconds to fill a form
  form.querySelectorAll('.field').forEach((f) => {
    const i = f.querySelector('input, select, textarea');
    i && i.addEventListener('blur', () => validateField(f));
    i && i.addEventListener('input', () => f.classList.contains('has-error') && validateField(f));
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const fields = [...form.querySelectorAll('.field')];
    const ok = fields.map(validateField).every(Boolean);
    if (!ok) {
      const bad = form.querySelector('.has-error input, .has-error select, .has-error textarea');
      bad && bad.focus();
      toast('Please check the highlighted fields.');
      return;
    }
    const fd = new FormData(form);
    const trap = String(fd.get('website') || '') || (performance.now() - born < 2500 ? 'too-fast' : '');   // honeypot field or impossibly fast = bot
    if (!trap && !throttle('evee-form-' + location.pathname)) {
      toast('Too many attempts — please try again in a few minutes.');
      return;
    }
    const data = {};
    fd.forEach((v, k) => { if (k !== 'website') data[k] = cleanText(v, /message|notes/.test(k) ? 1000 : 120); });
    const btn = form.querySelector('[type="submit"]');
    btn && (btn.disabled = true);
    setTimeout(() => {
      const okEl = form.parentElement.querySelector('.form-ok');
      if (!trap && success) success(data, okEl);
      form.style.display = 'none';
      okEl && okEl.classList.add('is-show');
      toast('Ready — choose how to send it below.');
      btn && (btn.disabled = false);
    }, 600);
  });
}

/** No backend: after validation the visitor sends the prepared message themselves (WhatsApp or email). */
export function composeActions(okEl, subject, lines) {
  if (!okEl) return;
  const text = `${subject}\n\n${lines.filter(Boolean).join('\n')}`.slice(0, 1500);
  const wa = `https://wa.me/${SITE.contact.whatsappNumber}?text=${encodeURIComponent(text)}`;
  const mail = `mailto:${SITE.contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
  let box = okEl.querySelector('.ok-actions');
  if (!box) { box = document.createElement('div'); box.className = 'ok-actions'; okEl.appendChild(box); }
  box.innerHTML = '';
  [['Send on WhatsApp', wa, 'btn btn-glow', true], ['Send by email', mail, 'btn btn-ghost', false]].forEach(([label, href, cls, ext]) => {
    const a = document.createElement('a');
    a.className = cls; a.textContent = label; a.href = href;
    if (ext) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
    box.appendChild(a);
  });
}

export function initNewsletter() {
  document.querySelectorAll('[data-newsletter]').forEach((f) => {
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      const i = f.querySelector('input');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(i.value.trim())) { toast('Please enter a valid email address.'); i.focus(); return; }
      i.value = '';
      toast('Subscribed — thank you!');
    });
  });
}
