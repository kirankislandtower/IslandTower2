'use client';

import { useSyncExternalStore, type ReactNode } from 'react';
import { m as motion } from 'framer-motion';
import { Link } from '@/i18n/navigation';
import { useArrive } from '../page/useArrive';

// The home page's shared parts, after the studio-site reference: a cool
// light ground, near-black ink, Island Tower's red as the only accent, one
// sans family set very large and tight, round buttons whose label rolls.

export const GROUND = '#eceef0';
export const INK = '#0e0f11';
export const FRAME = 'px-4 md:px-8';
export const DISPLAY = 'font-sans font-medium tracking-[-0.045em] leading-[0.92]';
export const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

const motionQuery = '(prefers-reduced-motion: reduce)';
function subscribeMotion(notify: () => void) {
  const query = window.matchMedia(motionQuery);
  query.addEventListener('change', notify);
  return () => query.removeEventListener('change', notify);
}

// Match SSR and only re-render when the preference actually differs.
export function useReducedMotion() {
  return useSyncExternalStore(subscribeMotion, () => window.matchMedia(motionQuery).matches, () => false);
}

type BtnProps = {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  tone?: 'red' | 'ink' | 'light' | 'line';
  size?: 'md' | 'lg';
  className?: string;
  external?: boolean;
};

// A round button; on hover the label rolls up and a fresh copy rolls in
export function Btn({ children, href, onClick, tone = 'ink', size = 'md', className = '', external }: BtnProps) {
  const tones = {
    red: 'bg-accent text-white hover:bg-[#b91c1c]',
    ink: 'bg-[#0e0f11] text-white hover:bg-accent',
    light: 'bg-white text-[#0e0f11] hover:bg-accent hover:text-white',
    line: 'bg-[#0e0f11]/[0.06] text-[#0e0f11] hover:bg-[#0e0f11] hover:text-white',
  }[tone];
  const sizes = size === 'lg' ? 'h-14 px-7 text-[17px]' : 'h-11 px-5 text-[15px]';
  const cls = `group relative inline-flex items-center gap-2.5 rounded-full font-medium leading-none overflow-hidden transition-[background-color,color,transform] duration-300 cursor-pointer focus-ring active:scale-[0.97] ${sizes} ${tones} ${className}`;
  const inner = (
    <>
      <span className="relative block overflow-hidden h-[1.1em]">
        <span className="block transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:-translate-y-full">{children}</span>
        <span className="absolute inset-x-0 top-full block transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:-translate-y-full" aria-hidden="true">
          {children}
        </span>
      </span>
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-70 transition-transform duration-300 group-hover:scale-150" aria-hidden="true" />
    </>
  );
  if (href && external) return <a href={href} className={cls}>{inner}</a>;
  if (href) return <Link href={href} className={cls}>{inner}</Link>;
  return <button type="button" onClick={onClick} className={cls}>{inner}</button>;
}

// Rises into place once as it comes into view; with reduced motion it is
// simply there. Content is never left hidden: it starts at a low opacity
// only after hydration, through framer's initial state.
export function Rise({ children, delay = 0, y = 28, className = '', as = 'div' }: { children: ReactNode; delay?: number; y?: number; className?: string; as?: 'div' | 'li' | 'p' }) {
  const reduce = useReducedMotion();
  const M = (as === 'li' ? motion.li : as === 'p' ? motion.p : motion.div) as typeof motion.div;
  // a plain element, so any hidden starting style is dropped with the remount
  if (reduce) {
    const Plain = as;
    return <Plain className={className}>{children}</Plain>;
  }
  return <Arrive M={M} className={className} delay={delay} y={y}>{children}</Arrive>;
}

function Arrive({ M, className, delay, y, children }: { M: typeof motion.div; className: string; delay: number; y: number; children: ReactNode }) {
  const { ref, controls } = useArrive({ delay, duration: 1.1, ease: EASE, margin: '0px 0px -10% 0px' });
  return (
    <M ref={ref as React.RefObject<HTMLDivElement>} className={`soft-rise ${className}`} initial={{ opacity: 0, y }} animate={controls}>
      {children}
    </M>
  );
}

// A heading whose lines slide up from behind a mask, one after another.
// The outer block (never clipped) decides when it is in view, and the
// lines follow through variants.
export function MaskLines({ lines, className = '', delay = 0, onLoad = false }: { lines: ReactNode[]; className?: string; delay?: number; onLoad?: boolean }) {
  const reduce = useReducedMotion();
  if (reduce) {
    return <>{lines.map((l, i) => <span key={i} className={`block ${className}`}>{l}</span>)}</>;
  }
  const trigger = onLoad
    ? { animate: 'show' }
    : { whileInView: 'show', viewport: { once: true, margin: '0px 0px -8% 0px' } };
  return (
    <motion.span className="block" initial="hide" {...trigger}>
      {lines.map((l, i) => (
        <span key={i} className="block overflow-hidden pb-[0.08em] -mb-[0.08em]">
          <motion.span
            className={`block ${className}`}
            variants={{ hide: { y: '105%' }, show: { y: 0, transition: { duration: onLoad ? 0.9 : 1.2, delay: delay + i * 0.08, ease: EASE } } }}
          >
            {l}
          </motion.span>
        </span>
      ))}
    </motion.span>
  );
}
