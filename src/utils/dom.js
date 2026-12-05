/** Tiny helpers to build DOM safely (textContent, never innerHTML with data). */
export function el(tag, props = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value == null || value === false) continue;
    if (key === 'class') node.className = value;
    else if (key === 'text') node.textContent = value;
    else if (key === 'style' && typeof value === 'object') Object.assign(node.style, value);
    else if (key.startsWith('on') && typeof value === 'function') node.addEventListener(key.slice(2).toLowerCase(), value);
    else if (key === 'dataset') Object.assign(node.dataset, value);
    else node.setAttribute(key, value === true ? '' : value);
  }
  for (const child of [].concat(children)) {
    if (child == null || child === false) continue;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return node;
}

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/** Logo mark: </> inside a circle. Original artwork for this project. */
export function markSvg(size = 48) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 48 48');
  svg.setAttribute('width', size);
  svg.setAttribute('height', size);
  svg.setAttribute('aria-hidden', 'true');
  svg.classList.add('mark');
  svg.innerHTML =
    '<circle cx="24" cy="24" r="22" fill="currentColor"/>' +
    '<path d="M18 16 10 24l8 8M30 16l8 8-8 8M26.5 13l-5 22" fill="none" stroke="var(--mark-ink, #121212)" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>';
  return svg;
}
