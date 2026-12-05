import { config } from '../config/app.config.js';
import { normalizeProfile } from './normalize.js';
import { loadStatic } from './providers/static.js';
import { loadGithub } from './providers/github.js';

const providers = {
  static: loadStatic,
  github: loadGithub,
};

/**
 * Single entry point for the UI to get a profile.
 * Swap `config.data.provider` to change where data comes from.
 */
export async function getProfile(username) {
  const user = (username || '').trim() || config.data.defaultUsername;
  const load = providers[config.data.provider];
  if (!load) throw new Error(`Unknown data provider "${config.data.provider}".`);
  const raw = await load(user);
  return normalizeProfile(raw);
}
