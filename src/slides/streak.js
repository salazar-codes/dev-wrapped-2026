import { t } from '../i18n/index.js';
import { el } from '../utils/dom.js';
import { formatDate } from '../utils/format.js';
import { countUp, riseIn } from './helpers.js';

const NS = 'http://www.w3.org/2000/svg';

function ring(fraction) {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 100 100');
  svg.innerHTML = `
    <defs><linearGradient id="streak-g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ff7a6b"/><stop offset=".5" stop-color="#ffcf5c"/><stop offset="1" stop-color="#c9f45b"/>
    </linearGradient></defs>
    <circle cx="50" cy="50" r="44" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="6"/>
    <circle class="streak-ring__arc" cx="50" cy="50" r="44" fill="none" stroke="url(#streak-g)" stroke-width="6"
      stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="${100 - fraction * 100}"/>`;
  return svg;
}

export default {
  id: 'streak',
  scene: 'streak',
  accent: '#ffcf5c',
  teaser: 'slides.streak.teaser',
  build(data) {
    const s = data.streak;
    // Ring fills relative to a month (capped) so short streaks still look good.
    const fraction = Math.min(1, s.longest.days / Math.max(30, s.longest.days * 1.15));
    return el('div', { class: 'slide__content center' }, [
      el('p', { class: 'slide__kicker', text: t('slides.streak.title') }),
      el('div', { class: 'streak-ring', 'data-depth': '1.2' }, [
        ring(fraction),
        el('div', { class: 'streak-ring__inner' }, [
          el('p', { class: 'big-number', dataset: { count: s.longest.days } }, String(s.longest.days)),
          el('p', { class: 'big-label', text: t('slides.streak.unit') }),
        ]),
      ]),
      s.longest.start && el('p', { class: 'slide__text', text: t('slides.streak.range', { start: formatDate(s.longest.start), end: formatDate(s.longest.end) }) }),
      s.activeDays > 0 && el('span', { class: 'chip chip--glass', text: t('slides.streak.activeDays', { count: s.activeDays }) }),
    ]);
  },
  animate(content, tl) {
    const num = content.querySelector('.big-number');
    tl.from(content.querySelector('.slide__kicker'), riseIn)
      .from(content.querySelector('.streak-ring'), { scale: 0.5, opacity: 0, filter: 'blur(16px)', duration: 0.9, ease: 'expo.out' }, '<0.1')
      .from(content.querySelector('.streak-ring__arc'), { attr: { 'stroke-dashoffset': 100 }, duration: 1.6, ease: 'power3.out' }, '<');
    countUp(tl, num, Number(num.dataset.count), '<', 1.4);
    tl.from([...content.children].slice(2), riseIn, '-=0.8');
  },
};
