/**
 * Error with a code the UI can translate: setup.errors.<code> in the locale files.
 * Codes: invalid, notFound, rateLimit, noActivity, network, data.
 */
export class ProfileError extends Error {
  constructor(code, vars = {}) {
    super(code);
    this.name = 'ProfileError';
    this.code = code;
    this.vars = vars;
  }
}
