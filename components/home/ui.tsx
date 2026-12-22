'use client';

import flow from '../era/flow.module.css';
import { type CSSProperties, createContext, useContext, useEffect, useRef, type ReactNode, type RefObject } from 'react';
import { m as motion, useMotionValue, scroll } from 'framer-motion';
import { useReducedMotion } from '../lx/kit';
import { Link } from '@/i18n/navigation';
import { arriveOnView } from '../page/arrive';
import { useArrive } from '../page/useArrive';

// Shared parts of the home page: the Evermind-style layout (warm cream
// ground, serif headings, small dotted labels, pill buttons) carried in
// Island Tower's own red.

export const CREAM = 'bg-card';
export const INK = 'text-foreground';
export const GUTTER = 'px-[18px] md:px-6 lg:px-8';
export const SERIF = 'font-serif [font-weight:360] tracking-[-0.03em]';

export const EASE = [0.22, 1, 0.36, 1] as const;

// "● HOW WE WORK" — the small dotted label above each heading
export function Label({ children, light = false, className = '' }: { children: ReactNode; light?: boolean; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 text-[12px] rtl:text-sm leading-snug font-medium tracking-[0.12em] uppercase ${light ? 'text-card' : 'text-muted-foreground'} ${className}`}>
      <span className="w-[5px] h-[5px] rounded-full bg-accent" aria-hidden="true" />
      {children}
    </span>
  );
}

type PillProps = { children: ReactNode; href?: string; onClick?: () => void; variant?: 'accent' | 'outline' | 'ghost-light' | 'dark' };

// Small rounded buttons; the text rolls up on hover, as on the reference
export function Pill({ children, href, onClick, variant = 'outline' }: PillProps) {
  const styles = {
    accent: 'bg-accent text-white hover:bg-[#b91c1c]',
    outline: 'border border-foreground/20 text-foreground hover:bg-foreground hover:text-card',
    'ghost-light': 'bg-white/10 text-card hover:bg-white/20 backdrop-blur-sm',
    dark: 'bg-foreground text-card hover:bg-accent',
  }[variant];
  const cls = `group relative inline-flex items-center min-h-11 px-5 rounded-full text-[14px] font-medium leading-none overflow-hidden transition-colors duration-300 cursor-pointer focus-ring ${styles}`;
  const inner = (
    <span className="relative block overflow-hidden leading-[1.55]">
      <span className="block transition-transform duration-500 ease-[cubic-bezier(.19,1,.22,1)] motion-safe:group-hover:-translate-y-full motion-safe:group-focus-visible:-translate-y-full">{children}</span>
      <span className="absolute inset-x-0 top-full block transition-transform duration-500 ease-[cubic-bezier(.19,1,.22,1)] motion-safe:group-hover:-translate-y-full motion-safe:group-focus-visible:-translate-y-full" aria-hidden="true">
        {children}
      </span>
    </span>
  );
  if (href) return <Link href={href} className={cls}>{inner}</Link>;
  return <button type="button" onClick={onClick} className={cls}>{inner}</button>;
}

// Rises into place once, as the element enters the screen
// Reveals with the scroll, bottom to top: a block comes onto the screen
// faint and a little low, and sharpens and rises into place as it
// is scrolled up, finishing about a third of the way up the screen. It
// follows the scroll both ways. A delay starts it a touch later, so blocks
// side by side still come in one after another.
// Pages inside <SoftReveal> get the gentle reveal: each block starts hidden
// and glides up once as it comes into view, on a long soft ease. Elsewhere
// Rise follows the scroll as before.
const SoftRevealOn = createContext(false);
export function SoftReveal({ children }: { children: ReactNode }) {
  return <SoftRevealOn.Provider value={true}>{children}</SoftRevealOn.Provider>;
}
export const SOFT_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

// Starts as the scroll-linked rise; a block below the first screen switches
// to the timed section reveal (whole block, 34px, .9s) when it arrives
function ScrollRise({ children, className, style, delay }: { children: ReactNode; className: string; style: CSSProperties; delay: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const stop = arriveOnView(el, delay);
    if (!stop) return;
    el.classList.remove(flow.rise);
    return () => { stop(); el.classList.add(flow.rise); };
  }, [delay]);
  return <div ref={ref} className={`${flow.rise} ${className}`} style={style}>{children}</div>;
}

function SoftRise({ children, className, delay, y }: { children: ReactNode; className: string; delay: number; y: number }) {
  const { ref, controls } = useArrive({ delay, duration: 0.82, ease: SOFT_EASE, margin: '0px 0px -6% 0px' });
  return (
    <motion.div ref={ref as RefObject<HTMLDivElement>} className={className} initial={{ opacity: 0, y }} animate={controls}>
      {children}
    </motion.div>
  );
}

export function Rise({ children, delay = 0, className = '', y = 24 }: { children: ReactNode; delay?: number; className?: string; y?: number }) {
  const soft = useContext(SoftRevealOn);
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  if (soft) return <SoftRise className={className} delay={delay} y={Math.max(y, 28)}>{children}</SoftRise>;
  const style = {
    '--lag': `${Math.min(14, delay * 48)}svh`,
    '--rise': `${y}px`,
  } as CSSProperties;
  return <ScrollRise className={className} style={style} delay={delay}>{children}</ScrollRise>;
}

// Track a stationary frame. The child pans inside it, leaving hover zoom
// and the surrounding link, caption or focus ring independent.
export function Drift({ children, amount = 9 }: { children: ReactNode; amount?: number }) {
  const frame = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = frame.current;
    if (!el || CSS.supports('view-timeline-name: --image')) return;
    // Earlier Safari and Firefox versions without CSS view timelines.
    const motionOK = matchMedia('(prefers-reduced-motion: no-preference)');
    let stop: VoidFunction | undefined;
    const sync = () => {
      stop?.();
      if (!motionOK.matches) return;
      stop = scroll((progress: number) => {
        el.style.setProperty('--position', String(progress * 2 - 1));
      }, { target: el, offset: ['start end', 'end start'] });
    };
    sync();
    motionOK.addEventListener('change', sync);
    return () => {
      stop?.();
      motionOK.removeEventListener('change', sync);
    };
  }, []);

  return (
    <span ref={frame} className={flow.drift} style={{ '--depth': Math.min(amount, 12) } as CSSProperties}>
      <span className={flow.track}>{children}</span>
    </span>
  );
}

// Stacking: the section stays pinned once its foot reaches the bottom of the
// screen, so the next section slides up over it. Returns how far it has been
// covered (0 to 1) for a gentle dim.
export function useStackUnder(ref: RefObject<HTMLElement>) {
  const reduce = useReducedMotion();
  const covered = useMotionValue(0);
  useEffect(() => {
    const el = ref.current;
    if (!el || reduce) return;
    const fit = () => {
      el.style.position = 'sticky';
      el.style.top = `${Math.min(0, window.innerHeight - el.offsetHeight)}px`;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    // How far the next section has come up over this one, read from the
    // next section (this one is pinned, so its own position stops moving)
    let frame = 0;
    const read = () => {
      frame = 0;
      const next = el.nextElementSibling as HTMLElement | null;
      if (!next) return;
      const top = next.getBoundingClientRect().top;
      covered.set(Math.min(1, Math.max(0, 1 - top / window.innerHeight)));
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(read); };
    read();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', fit);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', fit);
      el.style.position = '';
      el.style.top = '';
    };
  }, [ref, reduce, covered]);
  return covered;
}

export function ArrowCircle({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full ${className}`} aria-hidden="true">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="rtl:-scale-x-100">
        <line x1="5" y1="12" x2="19" y2="12" />
        <polyline points="12 5 19 12 12 19" />
      </svg>
    </span>
  );
}
