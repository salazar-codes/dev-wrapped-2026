import { config } from '../config/app.config.js';
import es from './locales/es.json';
import en from './locales/en.json';

/** Register new languages here (and in config.i18n.supportedLocales). */
const dictionaries = { es, en };
const listeners = new Set();
let locale = detectLocale();

function detectLocale() {
  const { defaultLocale, supportedLocales, storageKey } = config.i18n;
  const stored = safeStorage(() => localStorage.getItem(storageKey));
  if (stored && supportedLocales.includes(stored)) return stored;
  return defaultLocale;
}

function safeStorage(fn) {
  try {
    return fn();
  } catch {
    return null;
  }
}

function lookup(key, dict) {
  return key.split('.').reduce((node, part) => (node == null ? undefined : node[part]), dict);
}

/**
 * Translate a dotted key: t('slides.commits.label', { year: 2026 }).
 * Falls back to the default locale, then to the key itself.
 * Arrays/objects are returned as-is (used for weekdays, traits...).
 */
export function t(key, vars = {}) {
  let value = lookup(key, dictionaries[locale]);
  if (value === undefined) value = lookup(key, dictionaries[config.i18n.defaultLocale]);
  if (value === undefined) {
    console.warn(`[i18n] Missing key "${key}"`);
    return key;
  }
  if (typeof value !== 'string') return value;
  return value.replace(/\{(\w+)\}/g, (_, name) => (vars[name] ?? `{${name}}`));
}

export const getLocale = () => locale;

export function setLocale(next) {
  if (!dictionaries[next] || next === locale) return;
  locale = next;
  safeStorage(() => localStorage.setItem(config.i18n.storageKey, next));
  applyStaticTranslations();
  listeners.forEach((fn) => fn(locale));
}

export function toggleLocale() {
  const list = config.i18n.supportedLocales;
  setLocale(list[(list.indexOf(locale) + 1) % list.length]);
}

export const onLocaleChange = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

/**
 * Fills elements marked with data-i18n / data-i18n-attr in the static HTML.
 *   <span data-i18n="hero.cta"></span>
 *   <input data-i18n-attr="placeholder:setup.placeholder,aria-label:setup.label">
 */
export function applyStaticTranslations(root = document) {
  const vars = { year: config.year };
  document.documentElement.lang = locale;
  document.title = t('meta.title', vars);
  root.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n, vars);
  });
  root.querySelectorAll('[data-i18n-attr]').forEach((el) => {
    el.dataset.i18nAttr.split(',').forEach((pair) => {
      const [attr, key] = pair.split(':').map((s) => s.trim());
      el.setAttribute(attr, t(key, vars));
    });
  });
}
