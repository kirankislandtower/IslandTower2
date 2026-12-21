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

function animated(el: Element) {
  if (el.querySelector(MOVING)) return true;
  for (let n: Element | null = el; n && n.tagName !== 'MAIN'; n = n.parentElement) {
    if (n.matches(MOVING) || n.matches('[aria-hidden="true"], [role="dialog"], [hidden]')) return true;
    if (Array.from(n.classList).some((c) => OWN.test(c))) return true;
    if (n !== el && getComputedStyle(n).position === 'sticky') return true;
  }
  return false;
}

export default function TextArrive() {
  const pathname = usePathname();
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const stops: (() => void)[] = [];
    const run = () => {
      const seen = new Map<Element, number>();
      for (const el of Array.from(document.querySelectorAll<HTMLElement>(TEXT))) {
        if (el.dataset.arrive !== undefined || !el.textContent?.trim() || !el.offsetParent) continue;
        if (animated(el)) continue;
        // neighbours in the same block follow one another, 120ms apart
        const parent = el.parentElement!;
        const i = seen.get(parent) ?? 0;
        const stop = arriveOnView(el, Math.min(i * 0.12, 0.36));
        if (stop) { stops.push(stop); seen.set(parent, i + 1); }
      }
    };
    // after the page has hydrated and its own animations have set up
    const id = window.setTimeout(run, 400);
    // content swapped in later (tabs, filters)
    let t = 0;
    const mo = new MutationObserver(() => { clearTimeout(t); t = window.setTimeout(run, 300); });
    const main = document.querySelector('main');
    if (main) mo.observe(main, { childList: true, subtree: true });
    return () => { clearTimeout(id); clearTimeout(t); mo.disconnect(); stops.forEach((s) => s()); };
  }, [pathname]);
  return null;
}
