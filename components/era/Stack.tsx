'use client';

import { Children, useRef, type ReactNode } from 'react';
import { m as motion, useMotionValueEvent, useTransform } from 'framer-motion';
import { useStackUnder } from '@/components/home/ui';

// Sections that stack like cards: when a section has been read to its end it
// stays pinned and dims, while the next slides up over it on a rounded top
// edge with a soft shadow. Wrap two sections in <Stack> for one such moment;
// the last section in a Stack scrolls on normally.
function Card({ children, z, first, pin }: { children: ReactNode; z: number; first: boolean; pin: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const none = useRef<HTMLDivElement>(null);
  const covered = useStackUnder(pin ? ref : none);
  const dim = useTransform(covered, (v) => v * 0.38);
  // Once the next section covers this one completely, stop drawing it: a
  // stack of pinned full-screen layers is more than the browser can keep
  // painted while scrolling fast
  useMotionValueEvent(covered, 'change', (v) => {
    const el = ref.current;
    if (el) el.style.visibility = v >= 0.999 ? 'hidden' : '';
  });
  return (
    <div
      ref={ref}
      style={{ zIndex: z }}
      className={`relative bg-background ${first ? '' : 'rounded-t-[24px] md:rounded-t-[40px] overflow-clip shadow-[0_-24px_56px_-36px_rgba(58,49,35,.24)]'}`}
    >
      {children}
      <motion.div aria-hidden="true" className="absolute inset-0 z-20 bg-foreground pointer-events-none" style={{ opacity: dim }} />
    </div>
  );
}

export default function Stack({ children }: { children: ReactNode }) {
  const items = Children.toArray(children).filter(Boolean);
  // Its own box, so the pinned section lets go once the moment is over
  return (
    <div className="relative">
      {items.map((child, i) => (
        <Card key={i} z={i + 1} first={i === 0} pin={i < items.length - 1}>{child}</Card>
      ))}
    </div>
  );
}
