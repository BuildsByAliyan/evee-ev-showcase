# Security

This is a **static, frontend-only** site (no server, no database, no user accounts, no cookies, no analytics).
That removes most attack surface — the measures below cover what is left.

## Built-in protections

| Area | What is done |
|---|---|
| **Content-Security-Policy** | Meta CSP injected into every page **in the production build only** (so `npm run dev` on a phone keeps working): `script-src 'self'; style-src 'self'` (no inline script / style), `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, `connect-src 'self'`, only `youtube-nocookie.com` may be framed. |
| **XSS** | No `innerHTML` with user input anywhere. All data-driven markup goes through `esc()`; URL parameters (`?topic=`, `?model=`, `?plan=`) are **allow-listed**, never rendered as HTML. Links pass through `safeHref()` (only http/https/mailto/tel). |
| **Forms** | Client-side validation, `maxlength`, input sanitising (`cleanText`), hidden **honeypot** field, minimum fill time, per-tab **rate limit** (4 submits / 10 min). The site has no backend: after validation the visitor sends the prepared message themselves via WhatsApp or email. |
| **Clickjacking** | Frame-buster in `src/modules/security.js` (meta CSP cannot set `frame-ancestors`; `public/_headers` does when your host supports it). |
| **External links** | All `target="_blank"` links use `rel="noopener noreferrer"`. |
| **Third parties** | Fonts are self-hosted, nothing loads from a CDN. YouTube is **click-to-load** via `youtube-nocookie.com` in a sandboxed iframe. |
| **Referrer / privacy** | `strict-origin-when-cross-origin` referrer policy, no tracking. |
| **Supply chain** | Lock-file committed, `npm audit --audit-level=high` runs in CI, Dependabot updates npm + GitHub Actions weekly, CI uses least-privilege `permissions`. |
| **Disclosure** | `/.well-known/security.txt` (edit the placeholders). |

## Limits of GitHub Pages

GitHub Pages cannot send custom HTTP headers (HSTS, `X-Frame-Options`, `frame-ancestors`, `Permissions-Policy`).
If you want those too, put the site behind **Cloudflare** (free plan) or host it on **Netlify / Cloudflare Pages** — `public/_headers` already contains a complete, strict header set.
GitHub Pages still enforces HTTPS (turn on *Enforce HTTPS* in Settings → Pages).

## Repository hygiene checklist

- [ ] Turn on **2-factor authentication** for your GitHub account.
- [ ] Settings → Code security: enable **Dependabot alerts**, **secret scanning** and **push protection**.
- [ ] Settings → Branches: protect `main` (require PR + passing CI).
- [ ] Never commit secrets (this project needs none).
- [ ] Update `public/.well-known/security.txt` (and `public/security.txt`) with your real contact and domain.
- [ ] Review the `SITE_URL` in the workflow if you use a custom domain.

## Reporting a vulnerability

Please email the maintainer listed in `security.txt` with details and steps to reproduce. Do not open a public issue for security problems.

See [`docs/SECURITY-AUDIT.md`](docs/SECURITY-AUDIT.md) for the full audit report.
