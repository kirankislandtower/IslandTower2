'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

// Weighted, eased page scrolling. Lenis drives the native scroll position,
// so framer-motion's useScroll / sticky pins keep working unchanged.
export default function SmoothScroll() {
  // A refresh always opens at the top (the hero), instead of the browser
  // putting the visitor back where they were. Links to a #section still work.
  // Only the page being left is switched to manual, so the Back button still
  // returns to where the visitor was.
  useEffect(() => {
    const leave = () => { history.scrollRestoration = 'manual'; };
    window.addEventListener('beforeunload', leave);
    const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
    if (nav?.type === 'reload' && !window.location.hash) {
      window.scrollTo(0, 0);
      window.__lenis?.scrollTo(0, { immediate: true });
    }
    history.scrollRestoration = 'auto';
    return () => window.removeEventListener('beforeunload', leave);
  }, []);

  useEffect(() => {
    // Touch scrolling and anchor navigation already have native momentum.
    if (window.matchMedia('(prefers-reduced-motion: reduce), (pointer: coarse), (max-width: 767px)').matches) return;

    const lenis = new Lenis({ duration: 1.15, anchors: { offset: -90 }, autoRaf: true });
    window.__lenis = lenis;
    document.documentElement.style.scrollBehavior = 'auto';

    return () => {
      lenis.destroy();
      delete window.__lenis;
      document.documentElement.style.scrollBehavior = '';
    };
  }, []);

  return null;
}
