# Security audit — Evee showcase

**Scope:** `BuildsByAliyan/evee-ev-showcase` — static, frontend-only site on GitHub Pages (no server, database, auth, payments or file uploads).
**Method:** manual code review + automated browser tests (Playwright, desktop + iPhone emulation) + `npm audit`. Items that need a real server are marked **N/A**.
**Honest note:** no site can be called "100 % secure". This report lists what was checked, what was fixed, and what is still your action.

## Result

| # | Area | Status | Evidence / fix |
|---|---|---|---|
| 1 | Secrets & repo hygiene | ✅ | No secrets in code; `.gitignore` blocks `.env*`, keys, certs; nothing sensitive in `design-source/` |
| 2 | Auth / sessions / IDOR / payments / uploads | N/A | Static site — none exist |
| 3 | XSS | ✅ | No user input rendered as HTML; every template string goes through `esc()`; URL params (`topic`, `model`, `plan`) are allow-listed; outgoing links via `safeHref()`; test: `<script>` / `<img onerror>` payloads in the query string are ignored |
| 4 | Forms / bots | ✅ | Validation, `maxlength`, `cleanText()` strips tags & control chars, honeypot, minimum-fill-time, 4 sends / 10 min throttle. No data is sent anywhere — visitor sends the prepared message via WhatsApp/email |
| 5 | CSP | ✅ | Production build ships `script-src 'self'; style-src 'self'` (**no `unsafe-inline`**), `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, only `youtube-nocookie.com` framable. Verified: zero CSP violations on all 6 pages |
| 6 | Other headers | ⚠️ | GitHub Pages cannot send custom headers. `public/_headers` contains HSTS, XFO, CORP, COOP, Permissions-Policy for Netlify / Cloudflare. Frame-buster added as a fallback |
| 7 | Third parties / privacy | ✅ | Fonts self-hosted; YouTube is click-to-load via `youtube-nocookie.com` in a sandboxed iframe; no cookies, no analytics |
| 8 | Links | ✅ | All `target="_blank"` links have `rel="noopener noreferrer"` |
| 9 | Dependencies / supply chain | ✅ | `npm audit`: 0 vulnerabilities; lock-file committed; `npm ci --ignore-scripts` in CI; `.npmrc` `ignore-scripts=true`; Dependabot (npm + Actions); CodeQL; dependency-review on PRs |
| 10 | CI/CD | ⚠️ | Least-privilege `permissions`, no secrets used. **To do:** pin actions to full commit SHAs (Dependabot can keep them updated) |
| 11 | Source maps / debug | ✅ | No source maps in `dist/`; no `console` secrets |
| 12 | security.txt / disclosure | ✅ | `/.well-known/security.txt` + `/security.txt`, `SECURITY.md` |
| 13 | Availability | ✅ | Static CDN hosting, custom `404.html`; suggestion: free uptime monitor |
| 14 | Subdomain / DNS takeover | ⚠️ | Only relevant if you add a custom domain — keep the DNS record and the Pages setting in sync |

## Your checklist (5 minutes)

1. Enable **2FA** on the GitHub account.
2. Settings → Code security: **Dependabot alerts**, **secret scanning**, **push protection**.
3. Settings → Branches: protect `main`.
4. Settings → Pages: **Enforce HTTPS**.
5. Optional: put the site behind Cloudflare (free) to get the real security headers from `public/_headers`.
