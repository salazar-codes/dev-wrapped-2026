import { config } from '../config/app.config.js';
import { t } from '../i18n/index.js';
import { el } from '../utils/dom.js';
import { riseIn } from './helpers.js';

const fmtPct = (n) => `${Math.round(n * 10) / 10}%`;

export default {
  id: 'languages',
  scene: 'languages',
  accent: 'var(--c-cyan)',
  /** Skip this slide when there is nothing to show. */
  isEmpty: (data) => data.languages.length === 0,
  teaser: 'slides.languages.teaser',
  build(data) {
    const list = data.languages.slice(0, config.story.topLanguages);
    const max = list[0]?.percent || 100;
    const top = list[0];
    return el('div', { class: 'slide__content' }, [
      el('h2', { class: 'slide__title', 'data-depth': '0.5', text: t('slides.languages.title') }),
      el('ol', { class: 'rank-list' }, list.map((lang, i) => el('li', { class: 'rank-item' }, [
        el('span', { class: 'rank-item__pos', text: i + 1 }),
        el('span', { class: 'rank-item__name', text: lang.name }),
        el('span', { class: 'rank-item__value', text: fmtPct(lang.percent) }),
        el('span', { class: 'rank-item__bar' }, el('span', {
          style: { width: `${(lang.percent / max) * 100}%`, background: lang.color || 'var(--c-cyan)' },
        })),
      ]))),
      top && el('p', { class: 'slide__text card glass', text: t('slides.languages.footnote', { language: top.name, percent: Math.round(top.percent) }) }),
    ]);
  },
  animate(content, tl) {
    tl.from(content.querySelector('.slide__title'), riseIn)
      .from(content.querySelectorAll('.rank-item'), { ...riseIn, x: -30, y: 0, stagger: 0.12 }, '-=0.3')
      .from(content.querySelectorAll('.rank-item__bar span'), { scaleX: 0, duration: 1, stagger: 0.12, ease: 'power3.out' }, '<0.2')
      .from(content.querySelector('.card'), riseIn, '-=0.5');
  },
};
