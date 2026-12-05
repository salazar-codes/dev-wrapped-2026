import { config } from '../config/app.config.js';
import { normalizeProfile } from './normalize.js';
import { loadStatic } from './providers/static.js';
import { loadGithub } from './providers/github.js';
import { ProfileError } from './errors.js';

export { ProfileError };

/**
 * Single entry point for the UI to get a profile.
 *
 * config.data.provider:
 *  - 'hybrid' (default): empty input or the default user → static JSON (exact data);
 *                         any other username → live from the GitHub API in the browser.
 *  - 'static': always JSON files.
 *  - 'github': always live.
 */
export async function getProfile(username) {
  const typed = (username || '').trim();
  const fallback = config.data.defaultUsername;
  const isDefault = !typed || typed.toLowerCase() === fallback.toLowerCase();
  const mode = config.data.provider;

  let raw;
  if (mode === 'static' || (mode === 'hybrid' && isDefault)) {
    raw = await loadStatic(typed || fallback);
  } else if (mode === 'github' || mode === 'hybrid') {
    raw = await loadGithub(typed || fallback, config.year);
  } else {
    throw new Error(`Unknown data provider "${mode}".`);
  }

  try {
    return normalizeProfile(raw);
  } catch (err) {
    console.error(err);
    throw new ProfileError('data');
  }
}
