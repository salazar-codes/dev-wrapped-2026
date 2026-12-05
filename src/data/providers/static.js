import { config } from '../../config/app.config.js';

/**
 * Static provider: reads hand-made JSON files from /public/<staticBasePath>.
 * Lookup order: <typed username>.json (if not locked) → <defaultUsername>.json → <fallbackFile> (demo).
 */
export async function loadStatic(username) {
  const { staticBasePath, fallbackFile, lockToDefault, defaultUsername } = config.data;
  const base = `${import.meta.env.BASE_URL}${staticBasePath}`.replace(/\/{2,}/g, '/');
  const file = (name) => `${base}/${encodeURIComponent(name.toLowerCase())}.json`;
  const candidates = new Set();
  if (username && !lockToDefault) candidates.add(file(username));
  if (defaultUsername) candidates.add(file(defaultUsername));
  candidates.add(`${base}/${fallbackFile}`);

  for (const url of candidates) {
    try {
      const res = await fetch(url, { cache: 'no-cache' });
      if (res.ok) return await res.json();
    } catch {
      /* try next candidate */
    }
  }
  throw new Error(`No profile data found (tried: ${[...candidates].join(', ')}).`);
}
