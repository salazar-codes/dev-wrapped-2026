import gsap from 'gsap';
import { config } from '../config/app.config.js';

/**
 * Pointer / device-tilt parallax.
 * Any element with data-depth="<number>" inside the active root moves with the pointer.
 * Also forwards the pointer to the WebGL background.
 */
export function createParallax(background) {
  const { parallax, parallaxStrength } = config.effects;
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  let movers = [];
  let current = { x: 0, y: 0 };

  function setRoot(root) {
    movers = !parallax || reduced || !root
      ? []
      : [...root.querySelectorAll('[data-depth]')].map((node) => ({
          node,
          depth: parseFloat(node.dataset.depth) || 1,
          x: 0,
          y: 0,
        }));
    apply();
  }

  function apply() {
    background?.setPointer(current.x, -current.y);
  }

  // Uses the CSS `translate` property (see [data-depth] in story.css) so it never
  // fights with GSAP entrance tweens, which animate `transform`.
  gsap.ticker.add(() => {
    for (const m of movers) {
      const tx = current.x * parallaxStrength * m.depth;
      const ty = current.y * parallaxStrength * m.depth;
      if (Math.abs(tx - m.x) < 0.01 && Math.abs(ty - m.y) < 0.01) continue;
      m.x += (tx - m.x) * 0.08;
      m.y += (ty - m.y) * 0.08;
      m.node.style.translate = `${m.x.toFixed(2)}px ${m.y.toFixed(2)}px`;
    }
  });

  function onPointer(e) {
    current = { x: (e.clientX / window.innerWidth) * 2 - 1, y: (e.clientY / window.innerHeight) * 2 - 1 };
    apply();
  }

  function onTilt(e) {
    if (e.gamma == null) return;
    current = { x: gsap.utils.clamp(-1, 1, e.gamma / 25), y: gsap.utils.clamp(-1, 1, (e.beta - 45) / 25) };
    apply();
  }

  if (parallax && !reduced) {
    window.addEventListener('pointermove', onPointer, { passive: true });
    // Works on Android / desktop; iOS requires a permission prompt we skip on purpose.
    window.addEventListener('deviceorientation', onTilt, { passive: true });
  }

  return { setRoot };
}
