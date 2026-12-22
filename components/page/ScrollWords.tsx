'use client';

import { useEffect, useRef, useState } from 'react';
import { m as motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion';

// A statement that fills in word by word as it is scrolled: every word
// starts faint and turns to full ink in reading order, following the
// scroll both ways. Opacity only, so the browser never repaints the text.
function Word({ word, i, total, progress }: { word: string; i: number; total: number; progress: MotionValue<number> }) {
  const start = i / total;
  const end = Math.min(1, start + 1.5 / total);
  const opacity = useTransform(progress, [start, end], [0.14, 1]);
  return <motion.span style={{ opacity }}>{word}</motion.span>;
}

export default function ScrollWords({ text, className = '' }: { text: string; className?: string }) {
  // Read the preference only after mounting, so the server and the first
  // client render agree
  const pref = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const reduce = mounted && !!pref;
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.45'] });
  const words = text.split(/\s+/).filter(Boolean);

  if (reduce) return <p ref={ref} className={className}>{text}</p>;
  return (
    <p ref={ref} className={className} aria-label={text}>
      {words.map((w, i) => (
        <span key={i} aria-hidden="true">
          <Word word={w} i={i} total={words.length} progress={scrollYProgress} />
          {i < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </p>
  );
}
