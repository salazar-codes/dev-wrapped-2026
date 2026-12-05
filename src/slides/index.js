import opening from './opening.js';
import commits from './commits.js';
import languages from './languages.js';
import repos from './repos.js';
import activity from './activity.js';
import streak from './streak.js';
import personality from './personality.js';
import summary from './summary.js';

/**
 * Slide registry. Order and visibility are controlled by config.story.slides.
 * To add a slide: create a module with { id, scene, accent, teaser, build, animate }
 * and register it here.
 */
export const slideRegistry = Object.fromEntries(
  [opening, commits, languages, repos, activity, streak, personality, summary].map((s) => [s.id, s]),
);
