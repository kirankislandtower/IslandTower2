'use client';

import { useEffect, useRef } from 'react';
import { useAnimationControls } from 'framer-motion';
import { ARRIVE_EASE, ARRIVE_S, ARRIVE_Y, belowFold, scrollRise, whenArrives } from './arrive';

type Before = { delay: number; duration: number; ease: [number, number, number, number]; margin: string };

// For framer-motion blocks that start hidden (opacity 0, y). Below the first
// screen they take the section reveal; on the first screen they keep the
// entrance they had before (`before`), unchanged.
export function useArrive(before: Before) {
  const ref = useRef<HTMLElement>(null);
  const controls = useAnimationControls();
  const { delay, duration, ease, margin } = before;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.dataset.arrive = '';
    if (!belowFold(el)) {
      const io = new IntersectionObserver((es) => {
        if (!es.some((e) => e.isIntersecting)) return;
        io.disconnect();
        controls.start({ opacity: 1, y: 0, transition: { duration, delay, ease } });
      }, { rootMargin: margin });
      io.observe(el);
      return () => io.disconnect();
    }
    const detach = scrollRise(el);
    if (detach) {
      // the CSS scroll timeline drives it now: drop framer's hidden start
      // style for good, or the block vanishes once the timeline ends
      controls.set({ opacity: 1, y: 0 });
      el.style.opacity = '';
      el.style.transform = '';
      return detach;
    }
    controls.set({ y: ARRIVE_Y });
    return whenArrives(el, () => {
      controls.start({ opacity: 1, y: 0, transition: { duration: ARRIVE_S, delay, ease: ARRIVE_EASE } });
    }, () => {
      controls.stop();
      controls.set({ opacity: 0, y: ARRIVE_Y });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return { ref, controls };
}
