'use client';

import { useEffect, useRef } from 'react';
import type { gsap } from 'gsap';
import type { SplitText } from 'gsap/SplitText';
import flow from '../era/flow.module.css';
import { arriveOnView } from './arrive';

async function loadSplitText() {
  const [{ gsap }, { SplitText }] = await Promise.all([import('gsap'), import('gsap/SplitText')]);
  gsap.registerPlugin(SplitText);
  return { gsap, SplitText };
}

export const LIGHT = 'font-serif tracking-[-0.03em] [font-weight:360]';

type Props = {
  text: string;
  className?: string;
  delay?: number;
  stagger?: number;
  onView?: boolean;
  playKey?: string | number;
};

// Keep the server text readable. Only split a leaf during its entrance,
// then give wrapping, selection and kerning back to the browser.
export default function GrowText({
  text, className = '', delay = 0, stagger = 0.04, onView = true, playKey,
}: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const node = ref.current;
    if (!node || !('IntersectionObserver' in window)) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reduced.matches) return;
    // A section heading further down the page rises in whole, a beat after
    // its label; hero titles (h1, or already on screen) keep the line split
    if (onView && !node.closest('h1')) {
      const stop = arriveOnView(node, delay + 0.08);
      if (stop) return stop;
    }

    let cancelled = false;
    let split: SplitText | undefined;
    let timeline: gsap.core.Timeline | undefined;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) play();
    }, { rootMargin: '0px 0px 30px' });

    function finish() {
      cancelled = true;
      observer.disconnect();
      timeline?.kill();
      split?.revert();
      split = undefined;
      window.removeEventListener('resize', finish);
      reduced.removeEventListener('change', finish);
    }

    async function play() {
      observer.disconnect();
      if (!node?.isConnected || reduced.matches || !node.offsetWidth) return;
      const hero = node.closest('h1');
      // Let the CSS reveal finish if the heading is already visible.
      if (hero && getComputedStyle(node).opacity !== '0') return;
      window.addEventListener('resize', finish);
      reduced.addEventListener('change', finish);
      try {
        const { gsap, SplitText } = await loadSplitText();
        if (cancelled || !node.isConnected) return;
        if (hero) {
          if (getComputedStyle(node).opacity !== '0') return finish();
          node.dataset.split = 'true';
        }
        const rtl = getComputedStyle(node).direction === 'rtl';
        split = SplitText.create(node, {
          type: rtl ? 'lines' : 'lines,words',
          tag: 'span', mask: 'lines', aria: 'auto',
        });
        timeline = gsap.timeline({ delay, onComplete: finish });
        const step = Math.min(.092, .29 / Math.max(1, split.lines.length - 1));
        for (let i = 0; i < split.lines.length; i++) {
          const line = split.lines[i];
          // Extra room for Newsreader descenders and Arabic marks.
          (split.masks[i] as HTMLElement).style.overflowClipMargin = '0.18em';
          const words = line.children;
          timeline.from(rtl || !words.length ? line : words, {
            yPercent: 124, scaleY: .9, transformOrigin: '50% 100%',
            duration: .82, ease: 'power4.out',
            stagger: Math.min(stagger, .13 / Math.max(1, words.length - 1)),
          }, i * step);
        }
      } catch {
        finish();
      }
    }

    if (onView) observer.observe(node);
    else play();
    return finish;
  }, [text, delay, stagger, onView, playKey]);

  return <span key={text} ref={ref} className={`block ${flow.heading} ${className}`}>{text}</span>;
}
