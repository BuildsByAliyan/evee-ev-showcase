import '../styles/pages/about.css';
import { SITE } from '../data/site.js';

/** click-to-load YouTube (privacy-enhanced domain) — nothing third-party loads until the user presses play */
export function init() {
  const box = document.querySelector('[data-video]');
  if (!box) return;
  const btn = box.querySelector('.play');
  const id = SITE.youtubeVideoId;
  if (!/^[\w-]{6,20}$/.test(id)) return;
  btn.addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1`;
    f.title = 'Evee — company video';
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.setAttribute('allowfullscreen', '');
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    f.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-presentation');
    box.replaceChildren(f);
  });
}
