<div align="center">

<img src="docs/readme-assets/hero.svg" alt="Evee — Electric scooters for every street" width="100%">

<br>

[![Live site](https://img.shields.io/badge/LIVE%20SITE-ED1C24?style=for-the-badge&logo=githubpages&logoColor=white)](https://buildsbyaliyan.github.io/evee-ev-showcase/)
[![Vite](https://img.shields.io/badge/Vite-7-B81D24?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev)
[![GSAP](https://img.shields.io/badge/GSAP-MotionPath-F06338?style=for-the-badge&logo=greensock&logoColor=white)](https://gsap.com)
[![Security](https://img.shields.io/badge/npm%20audit-0%20vulnerabilities-1a1a1a?style=for-the-badge&logo=npm&logoColor=ED1C24)](docs/SECURITY-AUDIT.md)

**[Live demo](https://buildsbyaliyan.github.io/evee-ev-showcase/)** · **[Project guide (PDF)](docs/Evee-Project-Guide.pdf)** · **[Security audit](docs/SECURITY-AUDIT.md)** · **[Report an issue](https://github.com/BuildsByAliyan/evee-ev-showcase/issues)**

</div>

<img src="docs/readme-assets/divider.svg" width="100%" alt="">

## ✦ What is this?

A **frontend-only, 6-page showcase website** for **Evee** electric scooters (Fusion Engineering Private Limited, Lahore) — designed and built by **Aliyan Saleem · Creative Studio**.
Real product photography, scroll-driven storytelling with **GSAP MotionPath**, a touchable hero scooter, 8 real models, a 30-dealer finder, and a security-first static setup.

<img src="docs/readme-assets/stats.svg" width="100%" alt="6 pages, 8 models, 30 dealers, 0 vulnerabilities">

## ✦ The experience

### 1 · Coming your way — a scooter that drives down the page as you scroll
<img src="docs/readme-assets/ride.svg" width="100%" alt="Animated: the scooter follows a motion path toward the visitor">

### 2 · Anatomy — a camera that travels across the exploded view
<img src="docs/screenshots/feature-anatomy.jpg" width="100%" alt="Anatomy section: camera zoomed on the LED headlight">

### 3 · Eight real models, with per-model detail shots
<img src="docs/readme-assets/models.svg" width="100%" alt="Animated marquee of the 8 Evee models">

<img src="docs/screenshots/feature-gallery.jpg" width="100%" alt="Models page: viewer and per-model angle gallery">

## ✦ Pages

<table>
  <tr>
    <td width="50%"><a href="https://buildsbyaliyan.github.io/evee-ev-showcase/"><img src="docs/screenshots/page-home.jpg" alt="Home"></a><br><b>01 · Home</b><br><sub>Touchable hero, motion-path ride, anatomy camera, model strip</sub></td>
    <td width="50%"><a href="https://buildsbyaliyan.github.io/evee-ev-showcase/models.html"><img src="docs/screenshots/page-models.jpg" alt="Models"></a><br><b>02 · Models</b><br><sub>8 models · specs · battery options · warranty · compare table</sub></td>
  </tr>
  <tr>
    <td><a href="https://buildsbyaliyan.github.io/evee-ev-showcase/about.html"><img src="docs/screenshots/page-about.jpg" alt="About"></a><br><b>03 · About</b><br><sub>Company history, milestones, leadership, vision &amp; mission, video</sub></td>
    <td><a href="https://buildsbyaliyan.github.io/evee-ev-showcase/service-center.html"><img src="docs/screenshots/page-service.jpg" alt="Service Center"></a><br><b>04 · Service Center</b><br><sub>Dealer finder (search · city · pagination), warranty table, request form</sub></td>
  </tr>
  <tr>
    <td><a href="https://buildsbyaliyan.github.io/evee-ev-showcase/deals.html"><img src="docs/screenshots/page-deals.jpg" alt="Deals"></a><br><b>05 · Deals</b><br><sub>Price guide for every battery option + instalment planner</sub></td>
    <td><a href="https://buildsbyaliyan.github.io/evee-ev-showcase/contact.html"><img src="docs/screenshots/page-contact.jpg" alt="Contact"></a><br><b>06 · Contact</b><br><sub>Sales, helpline, WhatsApp, socials, enquiry form, FAQ</sub></td>
  </tr>
</table>

### Mobile
<img src="docs/screenshots/mobile.jpg" width="100%" alt="Mobile layouts: home, models, service center">

<img src="docs/readme-assets/divider.svg" width="100%" alt="">

## ✦ Security by design

<img src="docs/readme-assets/security.svg" width="100%" alt="Strict CSP, XSS-safe, anti-bot, supply chain, privacy, clickjacking">

| Protection | How |
|---|---|
| **Strict CSP** | Production build injects `script-src 'self'; style-src 'self'` — no inline script / style |
| **XSS** | No user input as HTML · `esc()` on every template · allow-listed URL params · `safeHref()` |
| **Forms** | Validation · sanitising · honeypot · minimum fill time · 4 sends / 10 min · no data leaves the browser |
| **Privacy** | Self-hosted fonts · no cookies / analytics · YouTube loads only after you press play |
| **Supply chain** | Lock-file · `npm ci --ignore-scripts` · `npm audit` in CI · Dependabot · CodeQL |
| **Disclosure** | `security.txt` · [`SECURITY.md`](SECURITY.md) · [audit report](docs/SECURITY-AUDIT.md) |

> GitHub Pages cannot send custom HTTP headers. [`public/_headers`](public/_headers) holds the full header set (HSTS, XFO, CORP…) for Cloudflare / Netlify — see [`SECURITY.md`](SECURITY.md).

## ✦ Design system

<img src="docs/readme-assets/palette.svg" width="100%" alt="Brand palette">

**Fonts (self-hosted):** Syne — display · Inter — body · JetBrains Mono — labels. Palette comes from the Creative Studio colour template.

<img src="docs/readme-assets/stack.svg" width="100%" alt="Tech stack">

## ✦ Quick start

```bash
git clone https://github.com/BuildsByAliyan/evee-ev-showcase.git
cd evee-ev-showcase
npm install
npm run dev          # http://localhost:5173
```

| Command | What it does |
|---|---|
| `npm run dev` | Dev server (also reachable from your phone on the same Wi-Fi — it prints a *Network* URL) |
| `npm run build` | Production build → `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run check` | `npm audit` (fails on high) + build |
| `npm run assets` | Rebuild model / bike / favicon images from `design-source/` |
| `npm run readme:assets` | Rebuild the animated README SVGs |

> **Don't double-click `index.html`.** ES modules need a web server — use `npm run dev`, or open the live site.
> **Phone testing:** run `npm run dev`, then open the printed `http://192.168.x.x:5173` address on your phone (same Wi-Fi).

## ✦ Go live on GitHub Pages

1. Push the **contents of this folder** (the folder that contains `package.json`) to `main` of
   [`BuildsByAliyan/evee-ev-showcase`](https://github.com/BuildsByAliyan/evee-ev-showcase).
2. **Settings → Pages → Build and deployment → Source: _GitHub Actions_**.
3. Every push to `main` audits, builds and deploys — live at
   **https://buildsbyaliyan.github.io/evee-ev-showcase/**
   (canonical URLs, `sitemap.xml`, `robots.txt` and the social image are generated automatically).

<details>
<summary><b>Prefer Vercel / Netlify?</b></summary>

It is a plain Vite static site, so it works there too: import the repo, framework **Vite**, build command `npm run build`, output directory `dist`. You then get a `*.vercel.app` (or `*.netlify.app`) URL. The relative `base` in `vite.config.js` works on both.
</details>

## ✦ Project structure

<details>
<summary><b>Open the folder tree</b></summary>

```
evee-ev-showcase/
├─ index.html  models.html  about.html  service-center.html  deals.html  contact.html  404.html
├─ partials/                 shared <head>, header, footer (injected at build time)
├─ public/
│  ├─ brand/                 logo + mark (transparent)
│  ├─ images/models/         8 real model photos (+ thumbs + 3 detail shots each)
│  ├─ images/bike/           cut-out hero scooter
│  ├─ images/photos/         exploded view, chassis, wheel, headlight, studio
│  ├─ _headers  security.txt  .well-known/  site.webmanifest  favicons
├─ src/
│  ├─ main.js                boot: fonts, scroll, nav, cursor, reveal, transitions
│  ├─ pages/                 home · models · about · service · deals · contact
│  ├─ modules/               smooth-scroll, transition, nav, cursor, reveal, forms, security …
│  ├─ data/                  ★ content: site, models, dealers, services, anatomy
│  └─ styles/                tokens · base · components · pages/*.css
├─ docs/
│  ├─ Evee-Project-Guide.pdf case-study / guide
│  ├─ SECURITY-AUDIT.md      audit report
│  ├─ readme-assets/         animated SVGs used by this README
│  └─ screenshots/           page screenshots used by this README
├─ design-source/            original photos + brand files
├─ tools/                    process_assets.py · build_readme_assets.py
├─ .github/                  deploy · CodeQL · dependency-review · dependabot
└─ SECURITY.md
```
</details>

## ✦ Customise

| Change… | Edit |
|---|---|
| Phone, email, address, hours, socials | `src/data/site.js` |
| Models: specs, prices, features, warranty, images | `src/data/models.js` |
| Dealers (add pages 2–4 of evee.pk/store-locator) | `src/data/dealers.js` |
| Replace a model photo | `public/images/models/<id>.webp` (+ `-thumb`, `-d1…d3`) — same file name |
| Extra angle photos for a model | `gallery: ['images/models/…']` in `models.js` |
| Colours / fonts | `src/styles/tokens.css` |

## ✦ Content & credits

Company text, contact details, dealer list and model specs/prices come from the client brief and evee.pk (as listed in Dec 2026) — **verify before publishing**. This is an independent showcase design; Evee brand assets belong to their owners.
A guide to the design process is in [`docs/Evee-Project-Guide.pdf`](docs/Evee-Project-Guide.pdf) (it describes an earlier concept stage — the site has since grown to 8 real models).

<img src="docs/readme-assets/footer.svg" width="100%" alt="Designed by Aliyan Saleem — Creative Studio">

<div align="center">

[<img src="docs/readme-assets/instagram.svg" width="52" alt="Instagram">](https://www.instagram.com/creativestudi0.pk_)&nbsp;
[<img src="docs/readme-assets/facebook.svg" width="52" alt="Facebook">](https://www.facebook.com/profile.php?id=61581528672455&ref=PROFILE_EDIT_xav_ig_profile_page_web#)&nbsp;
[<img src="docs/readme-assets/tiktok.svg" width="52" alt="TikTok">](https://www.tiktok.com/@creativestudi0.pk_)&nbsp;
[<img src="docs/readme-assets/linkedin.svg" width="52" alt="LinkedIn">](https://linkedin.com/in/aliyan-saleem)

<sub>© 2026 Creative Studio · All rights reserved</sub>

</div>
