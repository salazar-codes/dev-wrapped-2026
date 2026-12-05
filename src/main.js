import '@fontsource-variable/archivo/wdth.css';
import '@fontsource-variable/archivo/wdth-italic.css';
import '@fontsource-variable/unbounded';
import './styles/base.css';
import './styles/intro.css';
import './styles/setup.css';
import './styles/story.css';
import './styles/modal.css';

import { config } from './config/app.config.js';
import { applyStaticTranslations, toggleLocale } from './i18n/index.js';
import { GradientBackground } from './gl/background.js';
import { createParallax } from './core/parallax.js';
import { runIntro } from './views/intro.js';
import { runSetup } from './views/setup.js';
import { runStory } from './views/story.js';
import { createShare } from './share/shareModal.js';

/** Pushes config.theme colors into CSS custom properties. */
function applyTheme() {
  const root = document.documentElement.style;
  for (const [key, value] of Object.entries(config.theme)) root.setProperty(`--c-${key}`, value);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', config.theme.bg);
  document.documentElement.classList.toggle('no-grain', !config.effects.grain);
}

function createBackground() {
  if (!config.effects.webglBackground) {
    document.documentElement.classList.add('no-webgl');
    return null;
  }
  try {
    return new GradientBackground(document.getElementById('bg-canvas'), { scale: 0.5 });
  } catch (err) {
    console.warn('[dev-wrapped] WebGL background disabled:', err.message);
    document.documentElement.classList.add('no-webgl');
    return null;
  }
}

/** GitHub repo corner link + "by ..." footer, both driven by config.brand. */
function setupLinks() {
  const { repoUrl, credit } = config.brand;
  const repo = document.getElementById('repo-link');
  if (repoUrl) {
    repo.href = repoUrl;
    repo.hidden = false;
  }
  if (credit?.label) {
    const link = document.getElementById('credit-link');
    link.href = credit.url;
    link.textContent = credit.label;
    document.getElementById('site-footer').hidden = false;
  }
}

async function start() {
  applyTheme();
  applyStaticTranslations();
  document.getElementById('lang-toggle').addEventListener('click', toggleLocale);
  setupLinks();

  const background = createBackground();
  const parallax = createParallax(background);

  await runIntro({ background, parallax });

  const play = async () => {
    const data = await runSetup({ background, parallax });
    const share = createShare(data);
    runStory({ data, background, parallax, share, onClose: play });
  };
  play();
}

start();
