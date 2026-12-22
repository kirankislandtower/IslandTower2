'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { arriveOnView } from './page/arrive';

// Every heading and paragraph further down a page that has no entrance of
// its own rises in with the section reveal (see page/arrive), so the whole
// site reads the same way. Blocks that already animate, sit inside something
// that moves with the scroll, or are on the first screen are left alone.
const TEXT = 'main h2, main h3, main h4, main p, main blockquote';
const OWN = /(^|[_-])(rise|heading|enter|unveil|expand|lift|trace)/;
const MOVING = '[data-arrive], [style*="opacity"], [style*="transform"], [style*="clip-path"]';

// Ancestors are shared by many text blocks: remember each one's verdict
function animated(el: Element, memo: Map<Element, boolean>) {
  if (el.querySelector(MOVING)) return true;
  const path: Element[] = [];
  let found = false;
  for (let n: Element | null = el; n && n.tagName !== 'MAIN'; n = n.parentElement) {
    const known = memo.get(n);
    if (known !== undefined) { found = known; break; }
    path.push(n);
    if (n.matches(MOVING) || n.matches('[aria-hidden="true"], [role="dialog"], [hidden]')
      || Array.from(n.classList).some((c) => OWN.test(c))
      || (n !== el && getComputedStyle(n).position === 'sticky')) { found = true; break; }
  }
  // the element itself only counts for itself, not for what it contains
  path.slice(1).forEach((n) => memo.set(n, found));
  return found;
}

export default function TextArrive() {
  const pathname = usePathname();
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const stops: (() => void)[] = [];
    const run = () => {
      const all = Array.from(document.querySelectorAll<HTMLElement>(TEXT));
      const memo = new Map<Element, boolean>();
      const seen = new Map<Element, number>();
      let k = 0;
      // a few dozen at a time, in idle moments, so it never blocks scrolling
      // or taps; within a batch, measure everything first, then hide
      const step = () => {
        if (!live) return;
        const fold = window.innerHeight;
        const picked: HTMLElement[] = [];
        for (const end = Math.min(k + 30, all.length); k < end; k++) {
          const el = all[k];
          if (el.dataset.arrive !== undefined || !el.textContent?.trim() || !el.offsetParent) continue;
          if (animated(el, memo) || el.getBoundingClientRect().top < fold) continue;
          picked.push(el);
        }
        for (const el of picked) {
          // neighbours in the same block follow one another, 120ms apart
          const parent = el.parentElement!;
          const i = seen.get(parent) ?? 0;
          const stop = arriveOnView(el, Math.min(i * 0.12, 0.36), true);
          if (stop) { stops.push(stop); seen.set(parent, i + 1); }
        }
        if (k < all.length) idle(step);
      };
      step();
    };
    // after the page has hydrated and its own animations have set up, when
    // the browser has a moment to spare
    const idle = (fn: () => void) => (typeof window.requestIdleCallback === 'function'
      ? window.requestIdleCallback(fn, { timeout: 1500 }) : setTimeout(fn, 0));
    let live = true;
    const later = () => idle(() => { if (live) run(); });
    const id = window.setTimeout(later, 400);
    // content swapped in later (tabs, filters)
    let t = 0;
    const mo = new MutationObserver(() => { clearTimeout(t); t = window.setTimeout(later, 300); });
    const main = document.querySelector('main');
    if (main) mo.observe(main, { childList: true, subtree: true });
    return () => { live = false; clearTimeout(id); clearTimeout(t); mo.disconnect(); stops.forEach((s) => s()); };
  }, [pathname]);
  return null;
}
