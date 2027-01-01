import { defineConfig } from 'vite';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

/** <!--@include header--> -> partials/header.html (shared head / header / footer) */
function htmlPartials() {
  return {
    name: 'html-partials',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        return html.replace(/<!--@include ([\w-]+)-->/g, (_, name) =>
          readFileSync(resolve(__dirname, 'partials', `${name}.html`), 'utf8')
        );
      }
    },
    handleHotUpdate({ file, server }) {
      if (file.includes('/partials/')) server.ws.send({ type: 'full-reload' });
    }
  };
}

const PAGES = ['index.html', 'models.html', 'about.html', 'service-center.html', 'deals.html', 'contact.html'];
const SITE_URL = (process.env.SITE_URL || '').replace(/\/?$/, '/');   // e.g. https://user.github.io/evee-ev-showcase/

/** Strict Content-Security-Policy — injected ONLY in the production build (dev server needs inline styles + http on LAN/phone) */
function csp() {
  return {
    name: 'evee-csp',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        if (ctx.server || html.includes('Content-Security-Policy')) return html;   // 404.html ki apni CSP hai
        return html.replace('<head>', `<head>\n<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-src https://www.youtube-nocookie.com; object-src 'none'; base-uri 'self'; form-action 'self'; manifest-src 'self'">`);
      }
    }
  };
}

/** canonical + absolute og:url / og:image, plus sitemap.xml and robots.txt (only when SITE_URL is set) */
function seo() {
  return {
    name: 'evee-seo',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        if (!SITE_URL.startsWith('http')) return html;
        // 404 page kisi bhi gehre URL par khul sakta hai, is liye home link absolute hona chahiye
        if (ctx.path.endsWith('404.html')) return html.replace('href="./"', `href="${SITE_URL}"`);
        const file = (ctx.path || '/index.html').split('/').pop() || 'index.html';
        const loc = SITE_URL + (file === 'index.html' ? '' : file);
        const tags = `<link rel="canonical" href="${loc}">\n<meta property="og:url" content="${loc}">`;
        return html
          .replace(/(content=")[^"]*images\/og-cover\.jpg(")/, `$1${SITE_URL}images/og-cover.jpg$2`)
          .replace('</head>', `${tags}\n</head>`);
      }
    },
    closeBundle() {
      mkdirSync('dist', { recursive: true });
      const base = SITE_URL.startsWith('http') ? SITE_URL : '';
      if (base) {
        const today = new Date().toISOString().slice(0, 10);
        const urls = PAGES.map((p) => `  <url><loc>${base}${p === 'index.html' ? '' : p}</loc><lastmod>${today}</lastmod></url>`).join('\n');
        writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
      }
      writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\n${base ? `Sitemap: ${base}sitemap.xml\n` : ''}`);
    }
  };
}

export default defineConfig({
  // relative base => works on GitHub Pages (user.github.io/<repo>/) and on any static host
  base: './',
  plugins: [htmlPartials(), csp(), seo()],
  build: {
    target: 'es2020',
    assetsInlineLimit: 0,          // keep fonts as real files so the strict CSP (font-src 'self') stays valid
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      input: {
        index: resolve(__dirname, 'index.html'),
        models: resolve(__dirname, 'models.html'),
        about: resolve(__dirname, 'about.html'),
        service: resolve(__dirname, 'service-center.html'),
        deals: resolve(__dirname, 'deals.html'),
        contact: resolve(__dirname, 'contact.html'),
        notfound: resolve(__dirname, '404.html')
      }
    }
  }
});
