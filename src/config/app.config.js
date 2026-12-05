/**
 * Central configuration for Dev Wrapped.
 * Everything a maintainer is expected to tweak lives here:
 * brand, default user, data source, timings, colors and slide order.
 * Visible texts live in /src/i18n/locales/*.json (never hardcode copy in components).
 */
export const config = {
  brand: {
    /** Words of the big intro title. Rendered as "<first><second>" + mark + year. */
    titleWords: ['DEV', 'WRAPPED'],
    /** Text printed in the footer of the shareable image (e.g. your deployed URL). */
    siteLabel: 'github.com/{username}',
    /** Source code link shown as the GitHub icon (top-left corner). Empty string hides it. */
    repoUrl: 'https://github.com/salazar-codes/dev-wrapped-2026',
    /** Footer credit ("by <label>"). Set label to '' to hide it. */
    credit: { label: 'techingnotes', url: 'https://linktr.ee/techingnotes' },
  },

  /** Recap year shown in titles. The data file also carries its own `year`. */
  year: 2026,

  i18n: {
    defaultLocale: 'es',
    supportedLocales: ['es', 'en'],
    storageKey: 'devwrapped.locale',
  },

  data: {
    /**
     * Which provider loads the profile:
     *  - 'hybrid': default user from the static JSON (exact), any typed username live from GitHub.
     *  - 'static': only JSON files from /public/data/profiles/<username>.json
     *  - 'github': always live from the public GitHub API (in the visitor's browser, no token).
     */
    provider: 'hybrid',
    /**
     * Username used when the input is left empty.
     * Set VITE_WRAPPED_USER in .env.local (or in CI) to use your own profile without editing code.
     * The app loads public/data/profiles/<username>.json and falls back to the demo file.
     */
    defaultUsername: import.meta.env?.VITE_WRAPPED_USER || 'octocat',
    /** Folder (relative to the site root) holding the static JSON files. */
    staticBasePath: 'data/profiles',
    /** Demo file committed to the repo, loaded when <username>.json does not exist. */
    fallbackFile: 'default.json',
    /** Static mode only: ignore the typed username and always show the default profile. */
    lockToDefault: false,
  },

  intro: {
    /** Seconds the 0 → 100% loader takes. */
    loaderDuration: 2.4,
    /** Seconds the glowing mark stays on screen. */
    markHold: 1.4,
    /** Allow skipping the intro with a tap / Enter / Escape. */
    skippable: true,
  },

  story: {
    /** Auto-advance each slide after N ms. Set to 0 to disable. */
    autoAdvanceMs: 9000,
    /** Pressing and holding pauses the slide (like stories). */
    holdToPause: true,
    /**
     * Slide order. Remove an id to hide that slide.
     * Available: opening, commits, languages, repos, activity, streak, personality, summary
     */
    slides: ['opening', 'commits', 'languages', 'repos', 'activity', 'streak', 'personality', 'summary'],
    /** How many items to show in the "top" lists. */
    topLanguages: 5,
    topRepos: 5,
  },

  effects: {
    /** Animated WebGL background (falls back to CSS gradients when unsupported). */
    webglBackground: true,
    /** Pointer / device-tilt parallax on slide layers. */
    parallax: true,
    parallaxStrength: 14,
    /** Film grain overlay for the vintage look. */
    grain: true,
  },

  share: {
    width: 1080,
    height: 1920,
    fileName: 'dev-wrapped-{username}-{year}.png',
  },

  /**
   * Color tokens. CSS variables are generated from `theme.css` and these values,
   * so changing them here recolors the UI and the share image.
   */
  theme: {
    bg: '#121212',
    surface: '#1e1e1e',
    text: '#f5f1e8',
    muted: '#a8a39a',
    lime: '#c9f45b',
    coral: '#ff7a6b',
    peach: '#ffb199',
    cyan: '#6ff3e6',
    lavender: '#a58bff',
    /** Accent used for the share image text. */
    shareAccent: '#ff9e8a',
  },

  /**
   * Background scenes for the WebGL canvas, per slide.
   * mode: 'flow' (iridescent wave) | 'rings' (concentric ripples)
   * palette: 4 colors sampled along the waves.
   */
  scenes: {
    intro: { mode: 'flow', palette: ['#6ff3e6', '#a58bff', '#ff7a6b', '#c9f45b'], intensity: 0 },
    hero: { mode: 'flow', palette: ['#6ff3e6', '#a58bff', '#ff7a6b', '#f7b267'], intensity: 1 },
    setup: { mode: 'rings', palette: ['#c9f45b', '#ff7a6b', '#a58bff', '#6ff3e6'], intensity: 0.85 },
    opening: { mode: 'flow', palette: ['#ff7a6b', '#a58bff', '#6ff3e6', '#c9f45b'], intensity: 0.8 },
    commits: { mode: 'rings', palette: ['#c9f45b', '#6ff3e6', '#a58bff', '#ff7a6b'], intensity: 0.9 },
    languages: { mode: 'flow', palette: ['#6ff3e6', '#4a7bff', '#c9f45b', '#a58bff'], intensity: 0.9 },
    repos: { mode: 'rings', palette: ['#ffcf5c', '#ff7a6b', '#a58bff', '#6ff3e6'], intensity: 0.9 },
    activity: { mode: 'flow', palette: ['#a58bff', '#ff7a6b', '#ffcf5c', '#6ff3e6'], intensity: 0.85 },
    streak: { mode: 'rings', palette: ['#ff7a6b', '#ffcf5c', '#c9f45b', '#a58bff'], intensity: 1 },
    personality: { mode: 'flow', palette: ['#c9f45b', '#6ff3e6', '#ff7a6b', '#a58bff'], intensity: 1 },
    summary: { mode: 'flow', palette: ['#6ff3e6', '#a58bff', '#ff7a6b', '#f7b267'], intensity: 0.7 },
    share: { mode: 'flow', palette: ['#6ff3e6', '#a58bff', '#ff7a6b', '#f7b267'], intensity: 1 },
  },
};
