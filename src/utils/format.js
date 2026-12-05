import { getLocale, t } from '../i18n/index.js';

const intlLocale = () => (getLocale() === 'es' ? 'es-ES' : 'en-US');

export const formatNumber = (n) => new Intl.NumberFormat(intlLocale()).format(n);

export const formatCompact = (n) =>
  new Intl.NumberFormat(intlLocale(), { notation: 'compact', maximumFractionDigits: 1 }).format(n);

/** '2026-03-02' → '2 de marzo' / 'March 2' */
export function formatDate(iso) {
  if (!iso) return '—';
  const [y, m, d] = iso.split('-').map(Number);
  return new Intl.DateTimeFormat(intlLocale(), { day: 'numeric', month: 'long' }).format(new Date(y, m - 1, d));
}

/** 21 → '21:00' (es) / '9 PM' (en) */
export function formatHour(h) {
  const date = new Date(2000, 0, 1, h);
  return new Intl.DateTimeFormat(intlLocale(), { hour: 'numeric', hour12: getLocale() !== 'es', minute: getLocale() === 'es' ? '2-digit' : undefined }).format(date);
}

export const monthName = (i) => t('time.months')[i];
export const weekdayPlural = (i) => t('time.weekdays')[i];
export const weekdaySingular = (i) => t('time.weekdaysSingular')[i];

export const initials = (name = '') =>
  name
    .split(/[\s_-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('') || '?';
