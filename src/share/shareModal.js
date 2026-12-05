import { config } from '../config/app.config.js';
import { t } from '../i18n/index.js';
import { $, el } from '../utils/dom.js';
import { renderSummary } from './renderSummary.js';

let active = null;
let listenersReady = false;

/**
 * Generates the summary PNG (cached) and shows it in a modal with a download button.
 */
export function createShare(data) {
  const modal = $('#share-modal');
  const preview = $('#share-preview');
  const download = $('#share-download');
  let urlPromise = null;
  let onClose = null;
  let lastFocus = null;

  const fileName = () =>
    config.share.fileName.replace('{username}', data.profile.username).replace('{year}', data.year);

  function getImageUrl() {
    if (!urlPromise) {
      urlPromise = renderSummary(data)
        .then((canvas) => new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error('toBlob failed'))), 'image/png')))
        .then((blob) => URL.createObjectURL(blob))
        .catch((err) => {
          console.error(err);
          urlPromise = null;
          return null;
        });
    }
    return urlPromise;
  }

  function invalidate() {
    const old = urlPromise;
    urlPromise = null;
    old?.then((url) => url && setTimeout(() => URL.revokeObjectURL(url), 1000));
  }

  async function open(closeCallback) {
    onClose = closeCallback;
    lastFocus = document.activeElement;
    modal.hidden = false;
    download.setAttribute('aria-disabled', 'true');
    download.removeAttribute('href');
    preview.replaceChildren(el('p', { class: 'modal__status', text: t('modal.generating') }));
    modal.querySelector('.icon-btn').focus();

    const url = await getImageUrl();
    if (modal.hidden) return;
    if (!url) {
      preview.replaceChildren(el('p', { class: 'modal__status', text: t('modal.error') }));
      return;
    }
    preview.replaceChildren(el('img', { src: url, alt: t('modal.title'), width: config.share.width, height: config.share.height }));
    download.href = url;
    download.download = fileName();
    download.removeAttribute('aria-disabled');
    download.focus();
  }

  function close() {
    if (modal.hidden) return;
    modal.hidden = true;
    lastFocus?.focus?.();
    onClose?.();
    onClose = null;
  }

  active = { close };
  if (!listenersReady) {
    listenersReady = true;
    modal.addEventListener('click', (e) => e.target.closest('[data-close]') && active?.close());
    window.addEventListener('keydown', (e) => e.key === 'Escape' && active?.close());
  }

  // Warm up the image in the background so it is instant when requested.
  (window.requestIdleCallback || setTimeout)(() => getImageUrl());

  return { open, close, getImageUrl, invalidate, isOpen: () => !modal.hidden };
}
