import { t } from '../i18n/index.js';
import { el } from '../utils/dom.js';
import { riseIn } from './helpers.js';

/**
 * Last slide: preview of the shareable image + share / replay buttons.
 * The story engine passes `actions` with { share, replay, getImageUrl }.
 */
export default {
  id: 'summary',
  scene: 'summary',
  accent: 'var(--c-text)',
  teaser: null,
  autoAdvance: false,
  build(data, actions) {
    const preview = el('button', { type: 'button', class: 'summary__preview', 'aria-label': t('slides.summary.share'), onClick: actions.share },
      el('span', { class: 'spinner', 'aria-hidden': 'true' }));
    actions.getImageUrl().then((url) => {
      if (url) preview.replaceChildren(el('img', { src: url, alt: t('slides.summary.caption') }));
    });
    return el('div', { class: 'slide__content center' }, [
      el('h2', { class: 'slide__title', text: t('slides.summary.title') }),
      preview,
      el('p', { class: 'summary__caption', text: t('slides.summary.caption') }),
      el('div', { class: 'summary__actions' }, [
        el('button', { type: 'button', class: 'btn btn--light', onClick: actions.share }, t('slides.summary.share')),
        el('button', { type: 'button', class: 'btn btn--ghost', onClick: actions.replay }, `↻ ${t('slides.summary.replay')}`),
      ]),
    ]);
  },
  animate(content, tl) {
    tl.from(content.querySelector('.summary__preview'), { y: 60, rotate: -4, opacity: 0, scale: 0.9, duration: 1, ease: 'expo.out' })
      .from([...content.children].filter((n) => !n.classList.contains('summary__preview')), riseIn, '-=0.6');
  },
};
