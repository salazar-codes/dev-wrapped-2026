/**
 * "Dev personality" rules. The first rule whose `match` returns true wins.
 * Texts (title, description, traits) live in i18n under `personalities.<id>`.
 * A data file can force one with `personality.override: "<id>"`.
 *
 * Each `match` receives the normalized data object (see /docs/DATA_SCHEMA.md).
 */
export const personalities = [
  {
    id: 'streakMachine',
    glyph: '∞',
    match: (d) => d.streak.longest.days >= 45,
  },
  {
    id: 'nightOwl',
    glyph: '☾',
    match: (d) => d.activity.mostActiveHour >= 21 || d.activity.mostActiveHour <= 3,
  },
  {
    id: 'earlyBird',
    glyph: '☀',
    match: (d) => d.activity.mostActiveHour >= 5 && d.activity.mostActiveHour <= 9,
  },
  {
    id: 'weekendWarrior',
    glyph: '⚑',
    match: (d) => d.activity.mostActiveWeekday === 0 || d.activity.mostActiveWeekday === 6,
  },
  {
    id: 'polyglot',
    glyph: '✦',
    match: (d) => d.languages.length >= 6 && (d.languages[0]?.percent ?? 100) < 45,
  },
  {
    id: 'openSourceStar',
    glyph: '★',
    match: (d) => d.topRepos.reduce((sum, r) => sum + r.stars, 0) >= 500,
  },
  {
    // Fallback: always matches.
    id: 'architect',
    glyph: '◆',
    match: () => true,
  },
];
