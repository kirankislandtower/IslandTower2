'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { arriveOnView } from './page/arrive';

// Every heading and paragraph further down a page that has no entrance of
// its own rises in with the section reveal (see page/arrive), so the whole
// site reads the same way. Blocks that already animate, sit inside something
// that moves with the scroll, or are on the first screen are left alone.
const COPY = 'h2,h3,h4,h5,h6,p,blockquote,figcaption,dt,dd,label,legend,.type-label,.type-action,.type-summary,.type-copy,.type-lead,footer li,footer address a';
const CONTENT = 'main [data-fade], main :is(' + COPY + ')';
const EXCLUDE = 'header,[role="dialog"],[aria-hidden="true"],[hidden],.sr-only,[data-section="home"]';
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
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    // Horizontal desktop sequences stack vertically on smaller screens.
    // Each stacked item needs its own entrance, independent of the track.
    const stacked = matchMedia('(max-width: 960px)');
    const stops = new Map<HTMLElement, () => void>();
    const run = () => {
      stops.forEach((stop, el) => {
        if (!el.isConnected) { stop(); stops.delete(el); }
      });
      if (reduced.matches) return;
      const mobile = stacked.matches;
      const all = Array.from(document.querySelectorAll<HTMLElement>(CONTENT));
      const memo = new Map<Element, boolean>();
      const seen = new Map<Element, number>();
      let k = 0;
      // a few dozen at a time, in idle moments, so it never blocks scrolling
      // or taps; within a batch, measure everything first, then hide
      const step = () => {
        if (!live || reduced.matches || stacked.matches !== mobile) return;
        const fold = window.innerHeight;
        const picked: HTMLElement[] = [];
        for (const end = Math.min(k + 30, all.length); k < end; k++) {
          const el = all[k];
          if (el.dataset.arrive !== undefined || !el.offsetParent) continue;
          if (el.closest(EXCLUDE) && !el.hasAttribute('data-fade')) continue;
          if (el.parentElement?.closest('[data-scroll-rise],[data-fade="text"]')) continue;
          if (el.hasAttribute('data-fade') && (el.dataset.fade !== 'mobile' || mobile ||
              el.closest('[data-section="approach"],[data-section="services"]'))) {
            if (el.getBoundingClientRect().top >= fold) picked.push(el);
            continue;
          }
          if (!el.textContent?.trim()) continue;
          if (mobile) {
            // Respect dedicated heading animations and avoid animating an
            // inline label twice inside an already selected paragraph.
            if (el.parentElement?.closest(COPY) ||
                el.querySelector('[data-arrive],[data-split]') ||
                el.matches('[style*="opacity"],[style*="transform"]')) continue;
          } else if (el.parentElement?.closest(COPY) || el.closest('[data-fade]:not([data-fade=mobile])') || animated(el, memo)) continue;
          if (el.getBoundingClientRect().top < fold) continue;
          picked.push(el);
        }
        for (const el of picked) {
          if (el.parentElement?.closest('[data-scroll-rise]')) continue;
          // Keep neighbouring items close together even on a fast swipe.
          const parent = el.parentElement!;
          const i = seen.get(parent) ?? 0;
          const mobileText = mobile && el.matches('h2,h3,h4,p,blockquote');
          const delay = el.dataset.fadeDelay ?? (mobileText ? Math.min(i * .14, .28) : Math.min(i * .085, .2));
          const stop = arriveOnView(el, Number(delay), true);
          if (stop) { stops.set(el, stop); seen.set(parent, i + 1); }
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
    const refresh = () => {
      stops.forEach(stop => stop());
      stops.clear();
      later();
    };
    stacked.addEventListener('change', refresh);
    reduced.addEventListener('change', refresh);
    later();
    // content swapped in later (tabs, filters)
    let t = 0;
    const mo = new MutationObserver(records => {
      // Counters and gallery captions change text as the page scrolls.
      // Only schedule another scan for new blocks of content.
      for (const record of records) {
        for (const node of Array.from(record.addedNodes)) {
          if (!(node instanceof Element) || !(node.matches(CONTENT) || node.querySelector(CONTENT))) continue;
          clearTimeout(t);
          t = window.setTimeout(later, 300);
          return;
        }
      }
    });
    const main = document.querySelector('main');
    if (main) mo.observe(main, { childList: true, subtree: true });
    return () => {
      live = false;
      clearTimeout(t);
      mo.disconnect();
      stacked.removeEventListener('change', refresh);
      reduced.removeEventListener('change', refresh);
      stops.forEach(stop => stop());
    };
  }, [pathname]);
  return null;
}
