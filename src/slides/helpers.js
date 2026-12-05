import { formatNumber } from '../utils/format.js';

/** Adds a number count-up to a timeline. */
export function countUp(tl, node, value, position, duration = 1.6) {
  const obj = { v: 0 };
  node.textContent = formatNumber(0);
  tl.to(obj, {
    v: value,
    duration,
    ease: 'power3.out',
    onUpdate: () => (node.textContent = formatNumber(Math.round(obj.v))),
  }, position);
}

/** Standard "rise in" for a list of nodes. */
export const riseIn = { opacity: 0, y: 28, filter: 'blur(8px)', duration: 0.7, ease: 'power3.out', stagger: 0.08 };
