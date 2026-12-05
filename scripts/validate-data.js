#!/usr/bin/env node
/**
 * Validates every JSON file in public/data/profiles with the same
 * normalizer the app uses, and prints the derived values.
 * Usage: npm run validate:data
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { normalizeProfile } from '../src/data/normalize.js';

const dir = new URL('../public/data/profiles/', import.meta.url).pathname;
let failed = 0;

for (const file of readdirSync(dir).filter((f) => f.endsWith('.json'))) {
  try {
    const raw = JSON.parse(readFileSync(join(dir, file), 'utf8'));
    const problems = [];
    if (raw.commits?.byMonth && raw.commits.byMonth.length !== 12) problems.push('commits.byMonth must have 12 values');
    if (raw.activity?.byWeekday?.length !== 7) problems.push('activity.byWeekday must have 7 values');
    if (raw.activity?.byHour?.length !== 24) problems.push('activity.byHour must have 24 values');
    const pct = (raw.languages ?? []).reduce((s, l) => s + (l.percent || 0), 0);
    if (pct > 100.5) problems.push(`languages percent adds up to ${pct.toFixed(1)} (> 100)`);
    const d = normalizeProfile(raw);
    if (problems.length) throw new Error(problems.join('; '));
    console.log(`✔ ${file}  @${d.profile.username} · ${d.commits.total} commits · personality: ${d.personality.id}`);
  } catch (err) {
    failed++;
    console.error(`✘ ${file}: ${err.message}`);
  }
}
process.exit(failed ? 1 : 0);
