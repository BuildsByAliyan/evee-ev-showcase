/* Small security helpers — every dynamic string goes through these. */

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '`': '&#96;' };
/** escape text before it is placed inside an HTML template */
export const esc = (v) => String(v ?? '').replace(/[&<>"'`]/g, (c) => ESC[c]);

/** allow only http(s), mailto and tel links (blocks javascript:, data:, vbscript:) */
export function safeHref(href, fallback = '#') {
  try {
    const u = new URL(String(href), location.href);
    return ['http:', 'https:', 'mailto:', 'tel:'].includes(u.protocol) ? u.href : fallback;
  } catch { return fallback; }
}

/** trim, drop control chars + angle brackets, cap the length */
export function cleanText(v, max = 500) {
  return String(v ?? '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, max);
}

/** simple per-tab submit throttle: at most `limit` sends per `windowMs` */
export function throttle(key, limit = 4, windowMs = 10 * 60 * 1000) {
  const now = Date.now();
  let list = [];
  try { list = JSON.parse(sessionStorage.getItem(key) || '[]').filter((t) => now - t < windowMs); } catch { list = []; }
  if (list.length >= limit) return false;
  list.push(now);
  try { sessionStorage.setItem(key, JSON.stringify(list)); } catch { /* storage may be blocked */ }
  return true;
}

/** read a query parameter and accept it only if it is in the allow-list */
export function allowedParam(name, allowed) {
  const v = new URLSearchParams(location.search).get(name);
  return v && allowed.includes(v) ? v : null;
}

/** break out of third-party iframes (clickjacking) — meta CSP cannot set frame-ancestors */
export function frameBuster() {
  if (window.top !== window.self) {
    document.documentElement.style.display = 'none';
    try { window.top.location = window.self.location; } catch { /* sandboxed: stay hidden */ }
  }
}
