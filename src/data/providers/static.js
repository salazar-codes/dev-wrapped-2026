import { config } from '../../config/app.config.js';

/**
 * Static provider: reads hand-made JSON files from /public/<staticBasePath>.
 * Lookup order: <username>.json → <fallbackFile>.
 */
export async function loadStatic(username) {
  const { staticBasePath, fallbackFile, lockToDefault } = config.data;
  const base = `${import.meta.env.BASE_URL}${staticBasePath}`.replace(/\/{2,}/g, '/');
  const candidates = [];
  if (username && !lockToDefault) candidates.push(`${base}/${encodeURIComponent(username.toLowerCase())}.json`);
  candidates.push(`${base}/${fallbackFile}`);

  for (const url of candidates) {
    try {
      const res = await fetch(url, { cache: 'no-cache' });
      if (res.ok) return await res.json();
    } catch {
      /* try next candidate */
    }
  }
  throw new Error(`No profile data found (tried: ${candidates.join(', ')}).`);
}
