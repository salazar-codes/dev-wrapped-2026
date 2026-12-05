import { t } from '../i18n/index.js';
import { el } from '../utils/dom.js';
import { formatHour, weekdayPlural, weekdaySingular } from '../utils/format.js';
import { riseIn } from './helpers.js';

export default {
  id: 'activity',
  scene: 'activity',
  accent: 'var(--c-peach)',
  teaser: 'slides.activity.teaser',
  build(data) {
    const a = data.activity;
    const maxDay = Math.max(...a.byWeekday, 1);
    const maxHour = Math.max(...a.byHour, 1);
    const short = t('time.weekdaysShort');
    // Display Monday-first
    const order = [1, 2, 3, 4, 5, 6, 0];
    return el('div', { class: 'slide__content' }, [
      el('h2', { class: 'slide__title', 'data-depth': '0.5', text: t('slides.activity.title') }),
      el('div', { class: 'stat-row' }, [
        el('div', { class: 'stat glass' }, [
          el('span', { class: 'stat__value', text: weekdaySingular(a.mostActiveWeekday) }),
          el('span', { class: 'stat__label', text: t('slides.activity.dayLabel') }),
        ]),
        el('div', { class: 'stat glass' }, [
          el('span', { class: 'stat__value', text: formatHour(a.mostActiveHour) }),
          el('span', { class: 'stat__label', text: t('slides.activity.hourLabel') }),
        ]),
      ]),
      el('div', { class: 'bars', 'aria-hidden': 'true' }, order.map((i) => el('div', { class: 'bars__col' }, [
        el('div', { class: `bars__bar${i === a.mostActiveWeekday ? ' is-max' : ''}`, style: { height: `${(a.byWeekday[i] / maxDay) * 100}%` } }),
        el('span', { class: 'bars__label', text: short[i] }),
      ]))),
      el('div', { 'aria-hidden': 'true' }, [
        el('div', { class: 'hours' }, a.byHour.map((v) => el('span', { style: { opacity: 0.12 + (v / maxHour) * 0.88 } }))),
        el('div', { class: 'hours__axis' }, ['0h', '6h', '12h', '18h', '23h'].map((x) => el('span', { text: x }))),
      ]),
      el('p', { class: 'slide__text', text: t('slides.activity.note', { day: weekdayPlural(a.mostActiveWeekday), hour: formatHour(a.mostActiveHour) }) }),
    ]);
  },
  animate(content, tl) {
    tl.from([...content.children], riseIn)
      .from(content.querySelectorAll('.bars__bar'), { scaleY: 0, duration: 0.8, stagger: 0.06, ease: 'back.out(1.6)' }, '<0.3')
      .from(content.querySelectorAll('.hours span'), { scaleY: 0, opacity: 0, duration: 0.4, stagger: 0.025 }, '<0.2');
  },
};
