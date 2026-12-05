import { t } from '../i18n/index.js';
import { el } from '../utils/dom.js';
import { formatNumber, monthName } from '../utils/format.js';
import { countUp, riseIn } from './helpers.js';

export default {
  id: 'commits',
  scene: 'commits',
  accent: 'var(--c-lime)',
  teaser: 'slides.commits.teaser',
  build(data) {
    const c = data.commits;
    const max = Math.max(...c.byMonth, 1);
    const growth = c.growthPercent == null ? null
      : el('span', { class: 'chip chip--glass' }, (c.growthPercent >= 0 ? '▲ ' : '▼ ') +
          t(c.growthPercent >= 0 ? 'slides.commits.growthUp' : 'slides.commits.growthDown', { percent: Math.abs(c.growthPercent) }));

    const months = t('time.months');
    // Only show the contribution stats that have data.
    const stats = [
      ['pullRequests', data.contributions.pullRequests],
      ['issues', data.contributions.issues],
      ['reviews', data.contributions.reviews],
    ].filter(([, value]) => value > 0);
    return el('div', { class: 'slide__content center' }, [
      el('p', { class: 'big-number', 'data-depth': '0.8', dataset: { count: c.total } }, formatNumber(c.total)),
      el('p', { class: 'big-label', text: t(c.unit === 'commits' ? 'slides.commits.labelCommits' : 'slides.commits.label', { year: data.year }) }),
      growth,
      el('div', { class: 'bars', style: { width: '100%' }, 'aria-hidden': 'true' },
        c.byMonth.map((v, i) => el('div', { class: 'bars__col' }, [
          el('div', { class: `bars__bar${i === c.bestMonth ? ' is-max' : ''}`, style: { height: `${(v / max) * 100}%` } }),
          el('span', { class: 'bars__label', text: months[i].slice(0, 1).toUpperCase() }),
        ]))),
      el('p', { class: 'slide__text', text: t('slides.commits.bestMonth', { month: monthName(c.bestMonth) }) }),
      stats.length > 0 && el('div', { class: 'stat-row', style: { width: '100%' } }, stats.map(([key, value]) => el('div', { class: 'stat glass' }, [
        el('span', { class: 'stat__value', text: formatNumber(value) }),
        el('span', { class: 'stat__label', text: t(`slides.commits.${key}`) }),
      ]))),
    ]);
  },
  animate(content, tl) {
    const num = content.querySelector('.big-number');
    tl.from(num, { scale: 0.6, opacity: 0, filter: 'blur(20px)', duration: 0.9, ease: 'expo.out' });
    countUp(tl, num, Number(num.dataset.count), '<');
    tl.from([...content.children].slice(1), riseIn, '<0.3')
      .from(content.querySelectorAll('.bars__bar'), { scaleY: 0, duration: 0.8, stagger: 0.04, ease: 'back.out(1.5)' }, '<0.3');
  },
};
