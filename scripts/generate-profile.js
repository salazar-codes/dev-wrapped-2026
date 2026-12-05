#!/usr/bin/env node
/**
 * Generates public/data/profiles/<username>.json from public GitHub data.
 *
 *   node scripts/generate-profile.js <username> [year]
 *   GITHUB_TOKEN=xxx node scripts/generate-profile.js salazar-codes 2026   (token optional, raises rate limits)
 *
 * Sources (all public, no login needed):
 *  - REST /users/:user                     → profile
 *  - REST /users/:user/repos               → top repos, languages (repos pushed during the year)
 *  - REST /search/commits                  → commit times (most active hour)
 *  - github.com/users/:user/contributions  → daily contributions (total, months, weekdays, streak)
 *  - REST /search/issues                   → pull requests / issues opened during the year
 *
 * Output follows public/data/schema.json, so the app needs no changes.
 */
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const LANGUAGE_COLORS = {
  Java: '#b07219', JavaScript: '#f1e05a', TypeScript: '#3178c6', Python: '#3572A5', Go: '#00ADD8',
  HTML: '#e34c26', CSS: '#663399', SCSS: '#c6538c', Shell: '#89e051', Kotlin: '#A97BFF', 'C#': '#178600',
  PHP: '#4F5D95', Ruby: '#701516', Rust: '#dea584', Swift: '#F05138', Dart: '#00B4AB', Vue: '#41b883',
  'C++': '#f34b7d', C: '#555555', Dockerfile: '#384d54', Svelte: '#ff3e00',
};

const token = process.env.GITHUB_TOKEN;
const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'dev-wrapped-generator', ...(token && { Authorization: `Bearer ${token}` }) };

async function api(path) {
  const res = await fetch(`https://api.github.com${path}`, { headers });
  if (!res.ok) throw new Error(`GitHub API ${res.status} on ${path}: ${(await res.text()).slice(0, 200)}`);
  return res.json();
}

/** Parses the contributions calendar HTML → { 'YYYY-MM-DD': count } */
export function parseContributions(html) {
  const ids = {};
  for (const m of html.matchAll(/<td\b[^>]*class="ContributionCalendar-day"[^>]*>/g)) {
    const tag = m[0];
    const date = tag.match(/data-date="([\d-]+)"/)?.[1];
    const id = tag.match(/\bid="([^"]+)"/)?.[1];
    if (date && id) ids[id] = date;
  }
  const days = Object.fromEntries(Object.values(ids).map((d) => [d, 0]));
  for (const m of html.matchAll(/<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/g)) {
    const date = ids[m[1]];
    if (!date) continue;
    const n = m[2].match(/^(\d+)\s+contribution/);
    days[date] = n ? Number(n[1]) : 0;
  }
  return days;
}

async function contributions(user, year) {
  const res = await fetch(`https://github.com/users/${user}/contributions?from=${year}-01-01&to=${year}-12-31`, { headers: { 'User-Agent': headers['User-Agent'] } });
  if (!res.ok) throw new Error(`Contributions page ${res.status}`);
  const html = await res.text();
  const total = Number(html.match(/([\d,]+)\s+contributions?\s+in/)?.[1]?.replace(/,/g, '') ?? NaN);
  return { days: parseContributions(html), total };
}

export function longestStreak(days) {
  const active = Object.keys(days).filter((d) => days[d] > 0).sort();
  let best = { days: 0, start: null, end: null };
  let run = 0;
  let start = null;
  let prev = null;
  for (const d of active) {
    const cur = new Date(`${d}T00:00:00Z`);
    run = prev && (cur - prev) / 86400000 === 1 ? run + 1 : 1;
    if (run === 1) start = d;
    if (run > best.days) best = { days: run, start, end: d };
    prev = cur;
  }
  return best;
}

function currentStreak(days) {
  let n = 0;
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  if (!days[d.toISOString().slice(0, 10)]) d.setUTCDate(d.getUTCDate() - 1); // today may still be empty
  while (days[d.toISOString().slice(0, 10)] > 0) {
    n++;
    d.setUTCDate(d.getUTCDate() - 1);
  }
  return n;
}

async function searchCount(q) {
  try {
    return (await api(`/search/issues?q=${encodeURIComponent(q)}&per_page=1`)).total_count;
  } catch {
    return 0;
  }
}

async function main() {
  const [user, yearArg] = process.argv.slice(2);
  if (!user) {
    console.error('Usage: node scripts/generate-profile.js <username> [year]');
    process.exit(1);
  }
  const year = Number(yearArg) || new Date().getFullYear();
  const range = `${year}-01-01..${year}-12-31`;
  console.log(`→ Generating ${user} ${year}…`);

  const profile = await api(`/users/${user}`);
  const repos = [];
  for (let page = 1; page <= 5; page++) {
    const batch = await api(`/users/${user}/repos?per_page=100&page=${page}&sort=pushed`);
    repos.push(...batch);
    if (batch.length < 100) break;
  }
  const own = repos.filter((r) => !r.fork);

  // Languages: bytes of repos pushed during the year (falls back to all own repos)
  const yearRepos = own.filter((r) => r.pushed_at >= `${year}-01-01`);
  const langBytes = {};
  for (const r of (yearRepos.length ? yearRepos : own).slice(0, 30)) {
    for (const [lang, bytes] of Object.entries(await api(`/repos/${r.full_name}/languages`))) {
      langBytes[lang] = (langBytes[lang] || 0) + bytes;
    }
  }
  const totalBytes = Object.values(langBytes).reduce((a, b) => a + b, 0) || 1;
  const languages = Object.entries(langBytes)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([name, bytes]) => ({ name, percent: Math.round((bytes / totalBytes) * 1000) / 10, color: LANGUAGE_COLORS[name] ?? null }));

  // Top repos: by stars, then most recently pushed
  const topRepos = [...own]
    .sort((a, b) => b.stargazers_count - a.stargazers_count || b.pushed_at.localeCompare(a.pushed_at))
    .slice(0, 5)
    .map((r) => ({ name: r.name, description: r.description, stars: r.stargazers_count, forks: r.forks_count, language: r.language, url: r.html_url }));

  // Commit hours (public commits indexed by search, author local time)
  const byHour = Array(24).fill(0);
  for (let page = 1; page <= 10; page++) {
    const res = await api(`/search/commits?q=${encodeURIComponent(`author:${user} committer-date:${range}`)}&per_page=100&page=${page}`);
    for (const item of res.items) byHour[Number(item.commit.author.date.slice(11, 13))]++;
    if (res.items.length < 100) break;
  }

  // Daily contributions
  const { days, total } = await contributions(user, year);
  const prev = await contributions(user, year - 1).catch(() => ({ total: null }));
  const byMonth = Array(12).fill(0);
  const byWeekday = Array(7).fill(0);
  for (const [date, count] of Object.entries(days)) {
    const d = new Date(`${date}T00:00:00Z`);
    if (d.getUTCFullYear() !== year) continue;
    byMonth[d.getUTCMonth()] += count;
    byWeekday[d.getUTCDay()] += count;
  }

  const data = {
    $schema: '../schema.json',
    schemaVersion: 1,
    year,
    generatedAt: new Date().toISOString().slice(0, 10),
    profile: {
      username: profile.login,
      name: (profile.name || profile.login).trim(),
      avatarUrl: profile.avatar_url,
      bio: profile.bio,
      location: profile.location,
      followers: profile.followers,
      following: profile.following,
      publicRepos: profile.public_repos,
      joinedAt: profile.created_at?.slice(0, 10) ?? null,
    },
    commits: {
      total: Number.isFinite(total) ? total : byMonth.reduce((a, b) => a + b, 0),
      previousYearTotal: Number.isFinite(prev.total) ? prev.total : null,
      byMonth,
    },
    contributions: {
      pullRequests: await searchCount(`author:${user} type:pr created:${range}`),
      issues: await searchCount(`author:${user} type:issue created:${range}`),
      reviews: await searchCount(`reviewed-by:${user} type:pr created:${range}`),
      reposContributedTo: yearRepos.length,
    },
    languages,
    topRepos,
    activity: { byWeekday, byHour },
    streak: {
      longest: longestStreak(days),
      current: currentStreak(days),
      activeDays: Object.values(days).filter((c) => c > 0).length,
    },
    personality: { override: null },
  };

  const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'data', 'profiles', `${user.toLowerCase()}.json`);
  writeFileSync(out, `${JSON.stringify(data, null, 2)}\n`);
  console.log(`✔ Saved ${out} (${data.commits.total} contributions, ${languages.length} languages, streak ${data.streak.longest.days})`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(`✘ ${err.message}`);
    process.exit(1);
  });
}
