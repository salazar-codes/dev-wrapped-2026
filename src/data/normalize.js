import { personalities } from '../config/personalities.js';

const SCHEMA_VERSION = 1;

const argMax = (arr = []) => arr.reduce((best, v, i) => (v > arr[best] ? i : best), 0);
const toInt = (v, fallback = 0) => (Number.isFinite(Number(v)) ? Math.max(0, Math.round(Number(v))) : fallback);
const fill = (arr, len) => Array.from({ length: len }, (_, i) => toInt(arr?.[i]));

/**
 * Validates a raw profile object and returns a safe, fully-populated version
 * plus derived values (most active day/hour, personality...).
 * Every provider (static JSON, GitHub API...) must return data in the raw
 * schema; this function is the single place that turns it into what the UI consumes.
 */
export function normalizeProfile(raw) {
  if (!raw || typeof raw !== 'object') throw new Error('Profile data is empty or invalid.');
  if (raw.schemaVersion !== SCHEMA_VERSION) {
    console.warn(`[dev-wrapped] Expected schemaVersion ${SCHEMA_VERSION}, got ${raw.schemaVersion}.`);
  }
  if (!raw.profile?.username) throw new Error('profile.username is required.');

  const p = raw.profile;
  const languages = (raw.languages ?? [])
    .filter((l) => l?.name)
    .map((l) => ({ name: String(l.name), percent: Number(l.percent) || 0, color: l.color || null }))
    .sort((a, b) => b.percent - a.percent);

  const topRepos = (raw.topRepos ?? [])
    .filter((r) => r?.name)
    .map((r) => ({
      name: String(r.name),
      description: r.description ?? '',
      stars: toInt(r.stars),
      forks: toInt(r.forks),
      language: r.language ?? null,
      url: r.url ?? null,
    }))
    .sort((a, b) => b.stars - a.stars);

  const byWeekday = fill(raw.activity?.byWeekday, 7);
  const byHour = fill(raw.activity?.byHour, 24);

  const data = {
    year: toInt(raw.year, new Date().getFullYear()),
    generatedAt: raw.generatedAt ?? null,
    profile: {
      username: String(p.username),
      name: p.name || p.username,
      avatarUrl: p.avatarUrl || null,
      bio: p.bio ?? '',
      location: p.location ?? '',
      followers: toInt(p.followers),
      following: toInt(p.following),
      publicRepos: toInt(p.publicRepos),
      joinedAt: p.joinedAt ?? null,
    },
    commits: {
      total: toInt(raw.commits?.total),
      previousYearTotal: raw.commits?.previousYearTotal == null ? null : toInt(raw.commits.previousYearTotal),
      byMonth: fill(raw.commits?.byMonth, 12),
      /** 'contributions' (GitHub calendar, default) or 'commits' (public commits only, live mode). */
      unit: raw.commits?.unit === 'commits' ? 'commits' : 'contributions',
    },
    contributions: {
      pullRequests: toInt(raw.contributions?.pullRequests),
      issues: toInt(raw.contributions?.issues),
      reviews: toInt(raw.contributions?.reviews),
      reposContributedTo: toInt(raw.contributions?.reposContributedTo),
    },
    languages,
    topRepos,
    activity: {
      byWeekday,
      byHour,
      mostActiveWeekday: argMax(byWeekday),
      mostActiveHour: argMax(byHour),
    },
    streak: {
      longest: {
        days: toInt(raw.streak?.longest?.days),
        start: raw.streak?.longest?.start ?? null,
        end: raw.streak?.longest?.end ?? null,
      },
      current: toInt(raw.streak?.current),
      activeDays: toInt(raw.streak?.activeDays),
    },
  };

  const c = data.commits;
  c.growthPercent = c.previousYearTotal ? Math.round(((c.total - c.previousYearTotal) / c.previousYearTotal) * 100) : null;
  c.bestMonth = argMax(c.byMonth);

  data.personality = resolvePersonality(data, raw.personality?.override);
  return data;
}

function resolvePersonality(data, override) {
  const forced = override && personalities.find((x) => x.id === override);
  const match = forced || personalities.find((x) => x.match(data));
  return { id: match.id, glyph: match.glyph };
}
