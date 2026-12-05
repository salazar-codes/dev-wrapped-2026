/**
 * GitHub provider: builds a profile live, in the visitor's browser, from the public GitHub REST API.
 *
 * - No token and no backend: each visitor uses their own quota (60 requests/hour per IP,
 *   10 searches/minute). One Wrapped costs ~6-8 requests and is cached in localStorage.
 * - The contribution calendar is not reachable from the browser (no CORS), so activity is
 *   computed from the user's PUBLIC commits of the year (up to 300). Totals come from search counts.
 * - Returns the same raw shape as the static JSON files (see /public/data/schema.json).
 */
import { ProfileError } from '../errors.js';

const API = 'https://api.github.com';
const MAX_COMMIT_PAGES = 3; // 3 × 100 commits for hours / weekdays / streak
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour
const CACHE_PREFIX = 'devwrapped.github.';

const LANGUAGE_COLORS = {
  Java: '#b07219', JavaScript: '#f1e05a', TypeScript: '#3178c6', Python: '#3572A5', Go: '#00ADD8',
  HTML: '#e34c26', CSS: '#663399', SCSS: '#c6538c', Shell: '#89e051', Kotlin: '#A97BFF', 'C#': '#178600',
  PHP: '#4F5D95', Ruby: '#701516', Rust: '#dea584', Swift: '#F05138', Dart: '#00B4AB', Vue: '#41b883',
  'C++': '#f34b7d', C: '#555555', Dockerfile: '#384d54', Svelte: '#ff3e00', 'Jupyter Notebook': '#DA5B0B',
};

async function api(path) {
  let res;
  try {
    res = await fetch(`${API}${path}`, { headers: { Accept: 'application/vnd.github+json' } });
  } catch {
    throw new ProfileError('network');
  }
  if (res.ok) return res.json();
  if (res.status === 404 || res.status === 422) throw new ProfileError('notFound');
  if (res.status === 403 || res.status === 429) {
    const reset = Number(res.headers.get('x-ratelimit-reset'));
    const minutes = reset ? Math.max(1, Math.ceil((reset * 1000 - Date.now()) / 60000)) : 60;
    throw new ProfileError('rateLimit', { minutes });
  }
  throw new ProfileError('network');
}

const searchCount = (q) => api(`/search/issues?q=${encodeURIComponent(q)}&per_page=1`).then((r) => r.total_count);

function readCache(key) {
  try {
    const hit = JSON.parse(localStorage.getItem(key));
    return hit && Date.now() - hit.at < CACHE_TTL_MS ? hit.data : null;
  } catch {
    return null;
  }
}

function writeCache(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify({ at: Date.now(), data }));
  } catch {
    /* storage full or disabled: ignore */
  }
}

/** Longest run of consecutive dates ('YYYY-MM-DD') */
function longestStreak(dates) {
  const sorted = [...new Set(dates)].sort();
  let best = { days: 0, start: null, end: null };
  let run = 0;
  let start = null;
  let prev = null;
  for (const d of sorted) {
    const cur = Date.parse(`${d}T00:00:00Z`);
    run = prev !== null && cur - prev === 86400000 ? run + 1 : 1;
    if (run === 1) start = d;
    if (run > best.days) best = { days: run, start, end: d };
    prev = cur;
  }
  return best;
}

export async function loadGithub(username, year) {
  const key = `${CACHE_PREFIX}${username.toLowerCase()}.${year}`;
  const cached = readCache(key);
  if (cached) return cached;

  const range = `${year}-01-01..${year}-12-31`;
  const profile = await api(`/users/${encodeURIComponent(username)}`);
  if (profile.type && profile.type !== 'User') throw new ProfileError('notFound');
  const user = profile.login;

  const repos = await api(`/users/${user}/repos?per_page=100&sort=pushed`);
  const own = repos.filter((r) => !r.fork);

  // Languages: repo size by primary language (no extra requests), repos pushed this year first.
  const yearRepos = own.filter((r) => r.pushed_at >= `${year}-01-01`);
  const langSize = {};
  for (const r of yearRepos.length ? yearRepos : own) {
    if (r.language) langSize[r.language] = (langSize[r.language] || 0) + Math.max(r.size, 1);
  }
  const totalSize = Object.values(langSize).reduce((a, b) => a + b, 0) || 1;
  const languages = Object.entries(langSize)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([name, size]) => ({ name, percent: Math.round((size / totalSize) * 1000) / 10, color: LANGUAGE_COLORS[name] ?? null }));

  const topRepos = [...own]
    .sort((a, b) => b.stargazers_count - a.stargazers_count || b.pushed_at.localeCompare(a.pushed_at))
    .slice(0, 5)
    .map((r) => ({ name: r.name, description: r.description, stars: r.stargazers_count, forks: r.forks_count, language: r.language, url: r.html_url }));

  // Public commits of the year (the author's local time is kept in the ISO offset)
  const commitDates = [];
  let commitTotal = 0;
  for (let page = 1; page <= MAX_COMMIT_PAGES; page++) {
    const q = encodeURIComponent(`author:${user} committer-date:${range}`);
    let res;
    try {
      res = await api(`/search/commits?q=${q}&per_page=100&page=${page}&sort=committer-date`);
    } catch (err) {
      // Only page 1 is required. Huge accounts (e.g. torvalds) can fail or hit the
      // search limit on later pages: keep what we already have instead of aborting.
      if (page === 1) throw err;
      break;
    }
    if (page === 1) commitTotal = res.total_count;
    commitDates.push(...res.items.map((i) => i.commit.author.date));
    if (res.items.length < 100) break;
  }

  if (commitTotal === 0 && yearRepos.length === 0) throw new ProfileError('noActivity', { year });

  const byMonth = Array(12).fill(0);
  const byWeekday = Array(7).fill(0);
  const byHour = Array(24).fill(0);
  const days = [];
  for (const iso of commitDates) {
    const day = iso.slice(0, 10);
    if (!day.startsWith(String(year))) continue;
    days.push(day);
    byMonth[Number(iso.slice(5, 7)) - 1]++;
    byWeekday[new Date(`${day}T00:00:00Z`).getUTCDay()]++;
    byHour[Number(iso.slice(11, 13))]++;
  }
  // Scale months to the real total when only part of the commits was sampled.
  const sampled = byMonth.reduce((a, b) => a + b, 0);
  if (sampled && commitTotal > sampled) {
    const k = commitTotal / sampled;
    for (let i = 0; i < 12; i++) byMonth[i] = Math.round(byMonth[i] * k);
  }

  const [previousYearTotal, pullRequests, issues] = await Promise.all([
    api(`/search/commits?q=${encodeURIComponent(`author:${user} committer-date:${year - 1}-01-01..${year - 1}-12-31`)}&per_page=1`)
      .then((r) => r.total_count)
      .catch(() => null),
    searchCount(`author:${user} type:pr created:${range}`).catch(() => 0),
    searchCount(`author:${user} type:issue created:${range}`).catch(() => 0),
  ]);

  const data = {
    schemaVersion: 1,
    year,
    generatedAt: new Date().toISOString().slice(0, 10),
    profile: {
      username: user,
      name: (profile.name || user).trim(),
      avatarUrl: profile.avatar_url,
      bio: profile.bio,
      location: profile.location,
      followers: profile.followers,
      following: profile.following,
      publicRepos: profile.public_repos,
      joinedAt: profile.created_at?.slice(0, 10) ?? null,
    },
    commits: { total: commitTotal, previousYearTotal, byMonth, unit: 'commits' },
    contributions: { pullRequests, issues, reviews: 0, reposContributedTo: yearRepos.length },
    languages,
    topRepos,
    activity: { byWeekday, byHour },
    streak: { longest: longestStreak(days), current: 0, activeDays: new Set(days).size },
    personality: { override: null },
  };

  writeCache(key, data);
  return data;
}
