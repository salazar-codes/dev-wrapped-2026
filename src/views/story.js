import gsap from 'gsap';
import { config } from '../config/app.config.js';
import { t, onLocaleChange } from '../i18n/index.js';
import { $, el, markSvg } from '../utils/dom.js';
import { slideRegistry } from '../slides/index.js';

const HOLD_MS = 220;
const SWIPE_PX = 50;

/**
 * Story player (Instagram/Wrapped-like):
 * progress bars, tap left/right, swipe, keyboard, hold to pause, auto-advance.
 */
export function runStory({ data, background, parallax, share, onClose }) {
  const view = $('#view-story');
  const slides = config.story.slides.map((id) => slideRegistry[id]).filter((s) => s && !s.isEmpty?.(data));
  let index = -1;
  let slideTl = null;
  let progressTl = null;
  let paused = false;
  let current = null;

  // ---------- DOM ----------
  const segFills = [];
  const progress = el('div', { class: 'story__progress', role: 'progressbar', 'aria-valuemin': 1, 'aria-valuemax': slides.length },
    slides.map(() => {
      const fill = el('div', { class: 'story__seg-fill' });
      segFills.push(fill);
      return el('div', { class: 'story__seg' }, fill);
    }));
  const closeBtn = el('button', { type: 'button', class: 'icon-btn', 'aria-label': t('common.close'), onClick: () => close() }, '✕');
  const pausedLabel = el('span', { class: 'story__paused', text: t('common.pause') });
  const top = el('div', { class: 'story__top' }, [closeBtn, markSvg(30), pausedLabel]);
  const stage = el('div', { class: 'story__stage' });
  const nextBtn = el('button', { type: 'button', class: 'story__next', onClick: () => next() }, [
    el('span', { text: t('common.next') }),
    downArrow(),
  ]);
  const shareBtn = el('button', { type: 'button', class: 'btn btn--light story__share', onClick: () => openShare() }, t('story.share'));
  const bottom = el('div', { class: 'story__bottom' }, [nextBtn, shareBtn]);
  const root = el('div', { class: 'story', tabindex: '-1' }, [progress, top, stage, bottom]);

  view.replaceChildren(root);
  view.hidden = false;
  document.querySelector('#lang-toggle')?.classList.add('in-story');
  document.body.classList.add('is-story');

  // ---------- Slides ----------
  const actions = {
    share: () => openShare(),
    replay: () => show(0),
    getImageUrl: () => share.getImageUrl(),
  };

  function buildSlide(def) {
    const node = el('article', { class: 'slide', 'aria-roledescription': 'slide', style: { '--accent': def.accent } });
    if (def.teaser) node.append(el('p', { class: 'slide__teaser', text: t(def.teaser) }));
    const content = def.build(data, actions);
    node.append(content);
    return { node, content, teaser: node.querySelector('.slide__teaser') };
  }

  function show(i) {
    if (i < 0 || i >= slides.length) return;
    const def = slides[i];
    const prev = current;
    index = i;
    paused = false;
    root.classList.remove('is-paused');

    slideTl?.kill();
    progressTl?.kill();

    if (prev) {
      gsap.to(prev.node, { opacity: 0, scale: 0.96, filter: 'blur(10px)', duration: 0.35, onComplete: () => prev.node.remove() });
    }

    current = buildSlide(def);
    stage.append(current.node);
    current.node.classList.add('is-active');
    background?.setScene(def.scene);
    parallax?.setRoot(current.node);

    progress.setAttribute('aria-valuenow', i + 1);
    progress.setAttribute('aria-label', t('story.progress', { current: i + 1, total: slides.length }));
    segFills.forEach((f, k) => gsap.set(f, { scaleX: k < i ? 1 : 0 }));

    const isLast = i === slides.length - 1;
    nextBtn.style.visibility = isLast ? 'hidden' : 'visible';
    shareBtn.hidden = def.id === 'summary';

    // Entrance timeline
    slideTl = gsap.timeline({ delay: prev ? 0.2 : 0 });
    if (current.teaser) {
      gsap.set(current.content, { autoAlpha: 0 });
      slideTl
        .fromTo(current.teaser, { opacity: 0, y: 30, filter: 'blur(14px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.8, ease: 'expo.out' })
        .to(current.teaser, { opacity: 0, y: -50, filter: 'blur(14px)', duration: 0.6, ease: 'power2.in' }, '+=1.1')
        .set(current.content, { autoAlpha: 1 });
    }
    def.animate(current.content, slideTl, data);

    // Progress / auto-advance
    const ms = config.story.autoAdvanceMs;
    if (def.autoAdvance === false || !ms) {
      gsap.set(segFills[i], { scaleX: 1 });
    } else {
      progressTl = gsap.timeline({ delay: prev ? 0.2 : 0 })
        .fromTo(segFills[i], { scaleX: 0 }, { scaleX: 1, duration: ms / 1000, ease: 'none' })
        .call(next);
    }
  }

  const next = () => (index < slides.length - 1 ? show(index + 1) : null);
  const prev = () => show(Math.max(0, index - 1));

  function setPaused(value) {
    paused = value;
    root.classList.toggle('is-paused', value);
    [slideTl, progressTl].forEach((tl) => tl && (value ? tl.pause() : tl.resume()));
  }

  function openShare() {
    setPaused(true);
    share.open(() => setPaused(false));
  }

  // ---------- Input ----------
  let downAt = 0;
  let downX = 0;
  let downY = 0;
  let holdTimer = null;
  let heldPause = false;

  stage.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button, a, input')) return;
    downAt = performance.now();
    downX = e.clientX;
    downY = e.clientY;
    heldPause = false;
    if (config.story.holdToPause) {
      holdTimer = setTimeout(() => {
        heldPause = true;
        setPaused(true);
      }, HOLD_MS);
    }
  });

  stage.addEventListener('pointerup', (e) => {
    clearTimeout(holdTimer);
    if (!downAt || e.target.closest('button, a, input')) return;
    downAt = 0;
    if (heldPause) {
      setPaused(false);
      return;
    }
    const dx = e.clientX - downX;
    const dy = e.clientY - downY;
    if (Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(dy)) return dx < 0 ? next() : prev();
    if (dy < -SWIPE_PX && Math.abs(dy) > Math.abs(dx)) return next();
    const rect = stage.getBoundingClientRect();
    if (e.clientX - rect.left < rect.width / 3) prev();
    else next();
  });
  stage.addEventListener('pointercancel', () => {
    clearTimeout(holdTimer);
    if (heldPause) setPaused(false);
    downAt = 0;
  });
  stage.addEventListener('contextmenu', (e) => e.preventDefault());

  const onKey = (e) => {
    if (view.hidden || share.isOpen()) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') next();
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') prev();
    else if (e.key === ' ') {
      e.preventDefault();
      setPaused(!paused);
    }
  };
  window.addEventListener('keydown', onKey);

  const onVisibility = () => document.hidden && setPaused(true);
  document.addEventListener('visibilitychange', onVisibility);

  const offLocale = onLocaleChange(() => {
    closeBtn.setAttribute('aria-label', t('common.close'));
    pausedLabel.textContent = t('common.pause');
    nextBtn.firstChild.textContent = t('common.next');
    shareBtn.textContent = t('story.share');
    share.invalidate();
    show(index);
  });

  function close() {
    slideTl?.kill();
    progressTl?.kill();
    window.removeEventListener('keydown', onKey);
    document.removeEventListener('visibilitychange', onVisibility);
    offLocale();
    document.querySelector('#lang-toggle')?.classList.remove('in-story');
    document.body.classList.remove('is-story');
    gsap.to(root, {
      opacity: 0,
      scale: 0.96,
      duration: 0.35,
      onComplete: () => {
        view.hidden = true;
        view.replaceChildren();
        onClose?.();
      },
    });
  }

  gsap.from(root, { opacity: 0, duration: 0.5 });
  show(0);
  root.focus({ preventScroll: true });
}

function downArrow() {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('width', '22');
  svg.setAttribute('height', '22');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = '<path d="M12 4v15m0 0-6-6m6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>';
  return svg;
}
