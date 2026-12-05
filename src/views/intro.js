import gsap from 'gsap';
import { config } from '../config/app.config.js';
import { $, el, markSvg } from '../utils/dom.js';

/** Splits text into spans so GSAP can animate each character. */
const chars = (text, extraClass = '') =>
  el('span', { class: `hero-title__word ${extraClass}`.trim() }, [...text].map((c) => el('span', { class: 'char', text: c })));

function buildTitle() {
  const [first = 'DEV', second = 'WRAPPED'] = config.brand.titleWords;
  const title = $('#hero-title');
  title.replaceChildren(
    el('span', { class: 'hero-title__row', 'data-depth': '0.6' }, [chars(first, 'hero-title__word--light'), chars(second)]),
    el('span', { class: 'hero-title__row', 'data-depth': '0.9' }, [markSvg(), chars(String(config.year))]),
  );
  title.setAttribute('aria-label', `${first}${second} ${config.year}`);
}

/**
 * Intro sequence: loader 0→100% → glowing mark → hero title over the flowing gradient.
 * Resolves when the user presses the CTA.
 */
export function runIntro({ background, parallax }) {
  buildTitle();
  const view = $('#view-intro');
  const percent = $('#intro-percent');
  const orb = $('#intro-orb .orb');
  const hero = $('#intro-hero');
  const skip = $('#intro-skip');
  const cta = $('#hero-cta');
  const counter = { v: 0 };
  const { loaderDuration, markHold, skippable } = config.intro;

  gsap.set(orb, { scale: 0.55, opacity: 0, filter: 'blur(30px)' });
  gsap.set(cta, { opacity: 0, y: 20 });

  const tl = gsap.timeline();
  tl.to(skip, { opacity: 1, duration: 0.6 }, 0.4)
    .from(percent, { opacity: 0, scale: 0.9, duration: 0.4 }, 0)
    .to(counter, {
      v: 100,
      duration: loaderDuration,
      ease: 'power2.inOut',
      onUpdate: () => (percent.textContent = `${Math.round(counter.v)}%`),
    }, 0.1)
    .to(percent, { filter: 'blur(14px)', opacity: 0, scale: 1.08, duration: 0.5, ease: 'power2.in' })
    // glowing mark
    .to(orb, { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 1.1, ease: 'expo.out' })
    .to(orb, { rotate: 12, duration: markHold, ease: 'sine.inOut' }, '<')
    .to(orb, { scale: 1.6, opacity: 0, filter: 'blur(40px)', duration: 0.7, ease: 'power2.in' })
    .call(() => background?.setScene('hero', 1.6))
    // hero
    .set(hero, { visibility: 'visible' })
    .from('#hero-title .char', {
      opacity: 0,
      yPercent: 40,
      filter: 'blur(12px)',
      duration: 0.9,
      stagger: { each: 0.035, from: 'center' },
      ease: 'expo.out',
    }, '+=0.2')
    .from('#hero-title .mark', { scale: 0, rotate: -120, duration: 0.8, ease: 'back.out(2)' }, '<0.3')
    .from('.hero__subtitle', { opacity: 0, y: 16, filter: 'blur(6px)', duration: 0.7 }, '-=0.4')
    .to(cta, { opacity: 1, y: 0, duration: 0.7, ease: 'back.out(1.6)' }, '-=0.4')
    .to(skip, { opacity: 0, duration: 0.3 }, '<')
    .call(() => {
      view.classList.remove('is-skippable');
      parallax?.setRoot(hero);
    });

  const skipToEnd = () => tl.progress() < 0.98 && tl.progress(1);
  if (skippable) {
    view.classList.add('is-skippable');
    view.addEventListener('click', (e) => {
      if (!e.target.closest('button')) skipToEnd();
    });
    const onKey = (e) => {
      if (tl.progress() < 0.98 && ['Enter', 'Escape', ' '].includes(e.key)) skipToEnd();
    };
    window.addEventListener('keydown', onKey);
    tl.eventCallback('onComplete', () => window.removeEventListener('keydown', onKey));
  }

  return new Promise((resolve) => {
    cta.addEventListener('click', () => {
      gsap.timeline({ onComplete: () => { view.hidden = true; resolve(); } })
        .to('#hero-title .char', { opacity: 0, y: -30, filter: 'blur(10px)', stagger: 0.015, duration: 0.4 })
        .to('.intro__bottom', { opacity: 0, y: 20, duration: 0.35 }, '<');
    }, { once: true });
  });
}
