'use client';

import { useRef, useSyncExternalStore, type CSSProperties, type ReactNode } from 'react';
import { m as motion, useScroll, useTransform } from 'framer-motion';
import { useReducedMotion } from '../lx/kit';

const wide = '(min-width: 768px) and (min-height: 560px)';
function subscribe(notify: () => void) {
  const query = window.matchMedia(wide);
  query.addEventListener('change', notify);
  return () => query.removeEventListener('change', notify);
}

export function useWideViewport() {
  return useSyncExternalStore(subscribe, () => window.matchMedia(wide).matches, () => false);
}

// A layer that moves at its own speed as it passes through the screen.
// `y` is the offset in px when the layer enters at the bottom and when it
// leaves at the top; `scale` likewise, reaching its end value by the time
// the layer is centred.
export default function Parallax({
  children, y = [0, 0], scale, className = '', style,
}: { children?: ReactNode; y?: [number, number]; scale?: [number, number]; className?: string; style?: CSSProperties }) {
  const reduce = useReducedMotion();
  const wideViewport = useWideViewport();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const ty = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : y);
  const s = useTransform(scrollYProgress, [0, 0.5], reduce || !scale ? [1, 1] : scale, { clamp: true });
  return (
    <motion.div ref={ref} className={className} style={reduce || !wideViewport ? style : { ...style, y: ty, scale: s }}>
      {children}
    </motion.div>
  );
}
