'use client';

import Image from 'next/image';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useInView } from 'framer-motion';
import { Link } from '@/i18n/navigation';
import { useReducedMotion } from '../lx/kit';

export { Rise, MaskLines, useReducedMotion } from '../lx/kit';

export const HERO_CLIP = '[clip-path:inset(8px_round_12px)]';
export const FRAME = 'px-5 md:px-[5.5vw]';
export const DECO = 'font-deco uppercase font-light tracking-[0.01em] leading-[0.9]';
export const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

// Secondary display type on light backgrounds.
export function Copper({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <span className={`text-muted-foreground ${className}`}>
      {children}
    </span>
  );
}

type PillProps = { children: ReactNode; href?: string; onClick?: () => void; tone?: 'copper' | 'line' | 'ivory'; className?: string; external?: boolean };

// Rounded buttons in capitals; copper fill, a copper outline, or ivory
export function Pill({ children, href, onClick, tone = 'copper', className = '', external }: PillProps) {
  const tones = {
    copper: 'bg-foreground text-white hover:bg-muted-foreground',
    line: 'border border-foreground/55 text-foreground hover:bg-foreground hover:text-white',
    ivory: 'bg-[#ffffff] text-foreground hover:bg-accent',
  }[tone];
  const cls = `inline-flex items-center justify-center h-12 px-7 rounded-full text-[13px] font-medium tracking-[0.08em] uppercase transition-[background-color,color,transform] duration-300 active:scale-[0.97] cursor-pointer focus-ring ${tones} ${className}`;
  if (href && external) return <a href={href} className={cls}>{children}</a>;
  if (href) return <Link href={href} className={cls}>{children}</Link>;
  return <button type="button" onClick={onClick} className={cls}>{children}</button>;
}

// A round arrow button
export function RoundArrow({ dir = 1, onClick, label, className = '' }: { dir?: 1 | -1; onClick: () => void; label: string; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`w-14 h-14 rounded-full border border-foreground/50 text-foreground flex items-center justify-center hover:bg-foreground hover:text-white active:scale-95 transition-[background-color,color,transform] duration-300 cursor-pointer focus-ring ${className}`}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={dir < 0 ? 'rotate-180 rtl:rotate-0' : 'rtl:rotate-180'} aria-hidden="true">
        <path d="M4 12h16M14 6l6 6-6 6" />
      </svg>
    </button>
  );
}

// A fan of fine lines rising from the foot of a section, the Deco
// sunburst; it draws itself once as the section comes into view
export function DecoFan({ className = '' }: { className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const seen = useInView(ref, { once: true, margin: '0px 0px -20% 0px' });
  const reduce = useReducedMotion();
  const rays = [-62, -44, -26, -9, 9, 26, 44, 62];
  return (
    <svg ref={ref} viewBox="0 0 1000 600" preserveAspectRatio="xMidYMax slice" className={`pointer-events-none ${className}`} aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeOpacity="0.09" strokeWidth="1">
        {rays.map((a, i) => {
          const r = (a * Math.PI) / 180;
          return (
            <line
              key={a}
              x1="500" y1="600" x2={500 + Math.sin(r) * 900} y2={600 - Math.cos(r) * 900}
              pathLength={1}
              strokeDasharray="1"
              strokeDashoffset={reduce || seen ? 0 : 1}
              style={{ transition: `stroke-dashoffset 2.4s cubic-bezier(.22,1,.36,1) ${i * 0.08}s` }}
            />
          );
        })}
        {[180, 320, 460].map((r, i) => (
          <path
            key={r}
            d={`M ${500 - r} 600 A ${r} ${r} 0 0 1 ${500 + r} 600`}
            pathLength={1}
            strokeDasharray="1"
            strokeDashoffset={reduce || seen ? 0 : 1}
            style={{ transition: `stroke-dashoffset 2.8s cubic-bezier(.22,1,.36,1) ${0.4 + i * 0.15}s` }}
          />
        ))}
      </g>
    </svg>
  );
}

// Counts up once when seen, keeping the figure's own format
export function CountUp({ value, className = '' }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -60px 0px' });
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(value);
  const target = Number(value.replace(/[^\d]/g, ''));
  useEffect(() => {
    if (!inView || reduce || !target) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const k = Math.min(1, (now - start) / 1800);
      setShown(value.replace(/[\d,]+/, Math.round(target * (1 - Math.pow(1 - k, 4))).toLocaleString('en-US')));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, reduce, target, value]);
  return <span ref={ref} className={`tabular-nums ${className}`} dir="ltr">{shown}</span>;
}

// Original horizontal logo, including the company descriptor.
export const BRAND_LOGO = '/images/logo/island-tower-logo-dark.png';

export function BrandLogo({ className = '', priority }: { className?: string; priority?: boolean }) {
  return (
    <Image src={BRAND_LOGO} alt="Island Tower Electromechanical Works LLC"
      width={267} height={39} unoptimized priority={priority} className={`block h-auto ${className}`} />
  );
}

export function Photo({ src, alt = '', sizes, className = '', priority }: { src: string; alt?: string; sizes: string; className?: string; priority?: boolean }) {
  return (
    <span className={`absolute inset-0 block overflow-hidden bg-muted ${className}`}>
      <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" />
    </span>
  );
}
