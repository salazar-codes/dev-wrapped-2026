import { config } from '../config/app.config.js';
import { t } from '../i18n/index.js';
import { el } from '../utils/dom.js';
import { formatCompact } from '../utils/format.js';
import { riseIn } from './helpers.js';

export default {
  id: 'repos',
  scene: 'repos',
  accent: '#ffcf5c',
  /** Skip this slide when there is nothing to show. */
  isEmpty: (data) => data.topRepos.length === 0,
  teaser: 'slides.repos.teaser',
  build(data) {
    const repos = data.topRepos.slice(0, config.story.topRepos);
    return el('div', { class: 'slide__content' }, [
      el('h2', { class: 'slide__title', 'data-depth': '0.5', text: t('slides.repos.title') }),
      el('ol', { class: 'rank-list' }, repos.map((r, i) => el('li', { class: 'repo-card card glass' }, [
        el('span', { class: 'rank-item__pos', text: i + 1 }),
        el('span', { class: 'repo-card__name', text: r.name }),
        el('span', { class: 'repo-card__stars' }, [`★ ${formatCompact(r.stars)}`, el('small', { text: t('slides.repos.stars') })]),
        el('span', { class: 'repo-card__desc', text: [r.language, r.description].filter(Boolean).join(' · ') }),
      ]))),
    ]);
  },
  animate(content, tl) {
    tl.from(content.querySelector('.slide__title'), riseIn)
      .from(content.querySelectorAll('.repo-card'), { opacity: 0, x: 80, rotate: 3, duration: 0.8, stagger: 0.1, ease: 'expo.out' }, '-=0.3');
  },
};
