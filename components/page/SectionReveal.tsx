'use client';

import { useEffect } from 'react';

// Whole sections reveal with the scroll, bottom to top: each section after
// the banner comes onto the screen faint and a little low (opacity and
// transform only, which the browser moves without repainting), and
// sharpens and rises into place as one block as it is scrolled up,
// finishing when its top is a little over a third of the way up the
// screen. It follows the scroll both ways. Mount once inside <main>; a
// section can opt out with data-reveal="off".
const SELECTOR = 'main > section, main > div > section';
const RISE = 70; // px the section travels up while it reveals

export default function SectionReveal() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const all = Array.from(document.querySelectorAll<HTMLElement>(SELECTOR));
    // The first section is the banner, already on screen
    const els = all.slice(1).filter((el) => el.dataset.reveal !== 'off');
    // Each section's top on the page, measured from the layout (offsetTop
    // ignores the transforms set here), so scrolling never has to ask the
    // browser for a fresh layout; measured again whenever the page changes size
    const tops = new Map<HTMLElement, number>();
    const last = new Map<HTMLElement, string>(); // what was last written
    const measure = () => {
      for (const el of els) {
        let y = 0;
        let n: HTMLElement | null = el;
        while (n) { y += n.offsetTop; n = n.offsetParent as HTMLElement | null; }
        tops.set(el, y);
      }
    };
    let frame = 0;

    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      const sy = window.scrollY;
      const rise = window.innerWidth < 768 ? RISE * 0.6 : RISE;
      for (const el of els) {
        const top = (tops.get(el) ?? 0) - sy;
        const raw = Math.min(1, Math.max(0, (vh - top) / (vh * 0.62)));
        const t = 1 - Math.pow(1 - raw, 2);
        // Settled sections carry no style at all; others only when it changes
        const key = t >= 0.999 ? 'done' : t.toFixed(3);
        if (last.get(el) === key) continue;
        last.set(el, key);
        if (key === 'done') {
          el.style.opacity = '';
          el.style.transform = '';
          el.style.willChange = '';
          continue;
        }
        el.style.opacity = String(0.06 + 0.94 * t);
        el.style.transform = `translate3d(0, ${((1 - t) * rise).toFixed(1)}px, 0)`;
        el.style.willChange = 'opacity, transform';
      }
    };
    const request = () => { if (!frame) frame = requestAnimationFrame(update); };
    const remeasure = () => { measure(); request(); };

    measure();
    update();
    const ro = new ResizeObserver(remeasure);
    ro.observe(document.body);
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', remeasure);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      window.removeEventListener('scroll', request);
      window.removeEventListener('resize', remeasure);
      for (const el of els) { el.style.opacity = ''; el.style.transform = ''; el.style.willChange = ''; }
    };
  }, []);
  return null;
}
