'use client';

import { LazyMotion } from 'framer-motion';

// Every animated element on the site is framer-motion's light `m` component
// (imported as `motion`). The animation engine itself loads here, right
// after the page starts, instead of inside the first scripts: the first
// screen paints sooner and every animation runs exactly as before.
const load = () => import('./motion-engine').then((r) => r.default);

export default function MotionFeatures({ children }: { children: React.ReactNode }) {
  return <LazyMotion features={load}>{children}</LazyMotion>;
}
