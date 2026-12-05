import gsap from 'gsap';
import { config } from '../config/app.config.js';
import { t } from '../i18n/index.js';
import { $, el } from '../utils/dom.js';
import { initials } from '../utils/format.js';
import { getProfile } from '../data/index.js';

const USERNAME_RE = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;

/** Renders an avatar (image with initials fallback) into a container. */
export function renderAvatar(container, { avatarUrl, name, username }) {
  const fallback = () => container.replaceChildren(el('span', { class: 'avatar__initials', text: initials(name || username) }));
  if (!avatarUrl) return fallback();
  const img = el('img', { src: avatarUrl, alt: name || username, crossorigin: 'anonymous', decoding: 'async' });
  img.addEventListener('error', fallback, { once: true });
  container.replaceChildren(img);
}

let resolver = null;
let initialized = false;

const GLYPH = () => el('span', { class: 'orb__glyph', text: '</>' });

/** Shows the GitHub avatar while typing (no API quota used: plain image URL). */
function previewAvatar(container, username) {
  if (!username || !USERNAME_RE.test(username)) return container.replaceChildren(GLYPH());
  const img = el('img', { src: `https://github.com/${encodeURIComponent(username)}.png?size=240`, alt: '', decoding: 'async' });
  img.addEventListener('error', () => container.replaceChildren(GLYPH()), { once: true });
  container.replaceChildren(img);
}

/**
 * Username view. Resolves with the normalized profile data.
 * Empty input → default profile (static JSON). Any other username → live data (see src/data/index.js).
 * Can be called again (e.g. from the story close button).
 */
export function runSetup({ background, parallax }) {
  const view = $('#view-setup');
  const form = $('#setup-form');
  const input = $('#setup-input');
  const handle = $('#setup-handle');
  const submit = $('#setup-submit');
  const error = $('#setup-error');
  const errorText = $('#setup-error-text');
  const defaultBtn = $('#setup-default');
  const avatar = $('#setup-avatar');

  const updateHandle = () => {
    handle.textContent = `@${input.value.trim() || config.data.defaultUsername}`;
  };

  if (!initialized) {
    initialized = true;
    let busy = false;
    let previewTimer = null;

    const showError = (code, vars = {}) => {
      errorText.textContent = t(`setup.errors.${code}`, { year: config.year, ...vars });
      // Offer the featured profile when the typed user can't be loaded.
      defaultBtn.hidden = !['notFound', 'rateLimit', 'noActivity', 'network'].includes(code);
      error.hidden = false;
      gsap.fromTo(error, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.35 });
    };

    const go = async (username) => {
      if (busy) return;
      if (username && !USERNAME_RE.test(username)) {
        input.setAttribute('aria-invalid', 'true');
        input.focus();
        showError('invalid');
        return;
      }
      busy = true;
      error.hidden = true;
      submit.classList.add('is-loading');
      submit.setAttribute('aria-label', t('setup.loading'));
      try {
        const data = await getProfile(username);
        renderAvatar(avatar, data.profile);
        handle.textContent = `@${data.profile.username}`;
        await gsap.to(form.children, { opacity: 0, y: -20, filter: 'blur(8px)', duration: 0.45, stagger: 0.03, delay: 0.5 });
        view.hidden = true;
        resolver?.(data);
      } catch (err) {
        console.error(err);
        showError(err.code || 'network', { username, ...(err.vars || {}) });
      } finally {
        busy = false;
        submit.classList.remove('is-loading');
        submit.removeAttribute('aria-label');
      }
    };

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      go(input.value.trim());
    });
    $('#setup-skip').addEventListener('click', () => go(''));
    defaultBtn.addEventListener('click', () => {
      input.value = '';
      updateHandle();
      previewAvatar(avatar, '');
      go('');
    });
    input.addEventListener('input', () => {
      input.removeAttribute('aria-invalid');
      error.hidden = true;
      updateHandle();
      clearTimeout(previewTimer);
      previewTimer = setTimeout(() => previewAvatar(avatar, input.value.trim()), 500);
    });
  }

  error.hidden = true;
  view.hidden = false;
  updateHandle();
  background?.setScene('setup');
  parallax?.setRoot(view);
  gsap.fromTo(form.children,
    { opacity: 0, y: 24, filter: 'blur(8px)' },
    { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.7, stagger: 0.06, ease: 'power3.out' });

  return new Promise((resolve) => {
    resolver = resolve;
  });
}
