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

/**
 * Username view. Resolves with the normalized profile data.
 * In the MVP (`config.data.lockToDefault`) the input is cosmetic and the configured profile is used.
 * Can be called again (e.g. from the story close button).
 */
export function runSetup({ background, parallax }) {
  const view = $('#view-setup');
  const form = $('#setup-form');
  const input = $('#setup-input');
  const handle = $('#setup-handle');
  const submit = $('#setup-submit');
  const error = $('#setup-error');

  const updateHandle = () => {
    handle.textContent = `@${input.value.trim() || config.data.defaultUsername}`;
  };

  if (!initialized) {
    initialized = true;
    $('#setup-demo').hidden = !config.data.lockToDefault;
    let busy = false;
    const go = async (username) => {
      if (busy) return;
      if (username && !USERNAME_RE.test(username)) {
        input.setAttribute('aria-invalid', 'true');
        input.focus();
        return;
      }
      busy = true;
      error.hidden = true;
      submit.classList.add('is-loading');
      submit.setAttribute('aria-label', t('setup.loading'));
      try {
        const data = await getProfile(username);
        renderAvatar($('#setup-avatar'), data.profile);
        handle.textContent = `@${data.profile.username}`;
        await gsap.to(form.children, { opacity: 0, y: -20, filter: 'blur(8px)', duration: 0.45, stagger: 0.03, delay: 0.5 });
        view.hidden = true;
        resolver?.(data);
      } catch (err) {
        console.error(err);
        error.textContent = t('setup.error');
        error.hidden = false;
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
    input.addEventListener('input', () => {
      input.removeAttribute('aria-invalid');
      updateHandle();
    });
  }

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
