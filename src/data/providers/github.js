/**
 * GitHub provider (placeholder for a future version).
 *
 * Contract: `loadGithub(username)` must resolve to an object that follows
 * /public/data/schema.json (the same shape as the static JSON files).
 * normalizeProfile() takes care of the rest, so the UI never changes.
 *
 * Suggested sources when implementing:
 *  - GET https://api.github.com/users/{username}              → profile
 *  - GET https://api.github.com/users/{username}/repos        → topRepos, languages
 *  - GraphQL contributionsCollection (needs a token)          → commits, streak, activity
 */
export async function loadGithub(/* username */) {
  throw new Error('The GitHub provider is not implemented yet. Use data.provider = "static".');
}
