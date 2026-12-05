import { t } from '../i18n/index.js';
import { el } from '../utils/dom.js';
import { renderAvatar } from '../views/setup.js';
import { riseIn } from './helpers.js';

export default {
  id: 'opening',
  scene: 'opening',
  accent: 'var(--c-lime)',
  teaser: null,
  build(data) {
    const avatar = el('div', { class: 'avatar' });
    renderAvatar(avatar, data.profile);
    return el('div', { class: 'slide__content center' }, [
      el('div', { class: 'opening__avatar avatar-ring', 'data-depth': '1.6' }, avatar),
      el('span', { class: 'chip chip--lime' }, `@${data.profile.username}`),
      el('p', { class: 'slide__kicker', text: t('slides.opening.kicker', { year: data.year }) }),
      el('h2', { class: 'slide__title', 'data-depth': '0.6', text: t('slides.opening.title', { name: data.profile.name.split(' ')[0] }) }),
      el('p', { class: 'slide__text', text: t('slides.opening.subtitle') }),
    ]);
  },
  animate(content, tl) {
    tl.from(content.querySelector('.avatar-ring'), { scale: 0.4, opacity: 0, rotate: -90, filter: 'blur(20px)', duration: 1.1, ease: 'expo.out' })
      .from([...content.children].slice(1), riseIn, '-=0.6');
  },
};
