import { t } from '../i18n/index.js';
import { el } from '../utils/dom.js';
import { riseIn } from './helpers.js';

export default {
  id: 'personality',
  scene: 'personality',
  accent: 'var(--c-lime)',
  teaser: 'slides.personality.teaser',
  build(data) {
    const id = data.personality.id;
    return el('div', { class: 'slide__content center' }, [
      el('div', { class: 'persona__orb', 'data-depth': '1.6', 'aria-hidden': 'true', text: data.personality.glyph }),
      el('p', { class: 'slide__kicker', text: t('slides.personality.kicker') }),
      el('h2', { class: 'persona__title', 'data-depth': '0.6', text: t(`personalities.${id}.title`) }),
      el('p', { class: 'slide__text', text: t(`personalities.${id}.description`) }),
      el('div', { class: 'traits' }, t(`personalities.${id}.traits`).map((x) => el('span', { class: 'chip chip--glass', text: x }))),
    ]);
  },
  animate(content, tl) {
    tl.from(content.querySelector('.persona__orb'), { scale: 0, rotate: -180, filter: 'blur(20px)', duration: 1.2, ease: 'expo.out' })
      .from(content.querySelector('.persona__title'), { opacity: 0, scale: 1.4, filter: 'blur(18px)', duration: 0.9, ease: 'expo.out' }, '-=0.6')
      .from([content.querySelector('.slide__kicker'), content.querySelector('.slide__text')], riseIn, '-=0.5')
      .from(content.querySelectorAll('.traits .chip'), { opacity: 0, scale: 0.6, duration: 0.5, stagger: 0.08, ease: 'back.out(2)' }, '-=0.3');
  },
};
