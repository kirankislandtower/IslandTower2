'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import { ArrowCircle } from '@/components/home/ui';
import type { LocalizedProject } from '@/lib/projects';
import styles from './pipe-route.module.css';

// The core projects as stops on one chilled water line. A red pipe, routed
// like a drawing (straight runs, rounded bends), draws itself down the page
// as the reader scrolls. On wide screens it swings between the photographs,
// entering each at its top valve and leaving at the bottom one; on phones it
// runs down a rail beside them. Each photograph settles from a slight tilt
// when the pipe reaches it.
type Point = { x: number; y: number };

// Straight runs joined by quarter bends of radius r: down, across, down.
function route(points: Point[], r: number) {
  if (!points.length) return '';
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    const dx = b.x - a.x;
    if (Math.abs(dx) < 1) { d += ` L ${b.x} ${b.y}`; continue; }
    const mid = (a.y + b.y) / 2;
    const s = Math.sign(dx);
    const k = Math.min(r, Math.abs(dx) / 2, (b.y - a.y) / 4);
    d += ` L ${a.x} ${mid - k} Q ${a.x} ${mid} ${a.x + s * k} ${mid}`;
    d += ` L ${b.x - s * k} ${mid} Q ${b.x} ${mid} ${b.x} ${mid + k} L ${b.x} ${b.y}`;
  }
  return d;
}

export default function PipeRoute({ projects, valueLabel, cta, first = 2 }: { projects: LocalizedProject[]; valueLabel: string; cta: string; first?: number }) {
  const box = useRef<HTMLDivElement>(null);
  const pipe = useRef<SVGPathElement>(null);
  const [geo, setGeo] = useState<{ w: number; h: number; d: string; stops: number[] }>({ w: 0, h: 0, d: '', stops: [] });
  const [reached, setReached] = useState(-1);

  // Measure the valves and route the pipe through them.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const wide = matchMedia('(min-width: 768px)');
    const measure = () => {
      const base = el.getBoundingClientRect();
      const at = (v: Element) => {
        const r = v.getBoundingClientRect();
        return { x: r.left + r.width / 2 - base.left, y: r.top + r.height / 2 - base.top };
      };
      const tops = Array.from(el.querySelectorAll(wide.matches ? '[data-valve="top"]' : '[data-valve="rail"]')).map(at);
      if (!tops.length) return;
      let points: Point[];
      if (wide.matches) {
        const bottoms = Array.from(el.querySelectorAll('[data-valve="bottom"]')).map(at);
        points = [{ x: tops[0].x, y: 0 }];
        tops.forEach((t, i) => points.push(t, bottoms[i]));
        points.push({ x: bottoms[bottoms.length - 1].x, y: base.height });
      } else {
        points = [{ x: tops[0].x, y: 0 }, ...tops, { x: tops[0].x, y: base.height }];
      }
      setGeo({ w: base.width, h: base.height, d: route(points, Math.min(72, base.width * 0.05)), stops: tops.map((t) => t.y) });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    wide.addEventListener('change', measure);
    return () => { ro.disconnect(); wide.removeEventListener('change', measure); };
  }, []);

  // Draw the pipe down to the reading line (62% of the screen). Lengths are
  // looked up by height, so the horizontal runs fill as the reader passes.
  useEffect(() => {
    const el = box.current;
    const path = pipe.current;
    if (!el || !path || !geo.d) return;
    const total = path.getTotalLength();
    const samples: { len: number; y: number }[] = [];
    for (let i = 0; i <= 800; i++) {
      const len = (total * i) / 800;
      samples.push({ len, y: path.getPointAtLength(len).y });
    }
    path.style.strokeDasharray = `${total} ${total}`;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0;
    const draw = () => {
      frame = 0;
      const line = still ? Infinity : innerHeight * 0.62 - el.getBoundingClientRect().top;
      let len = 0;
      for (const s of samples) { if (s.y <= line) len = s.len; else break; }
      path.style.strokeDashoffset = String(total - len);
      let n = -1;
      geo.stops.forEach((y, i) => { if (y <= line + 40) n = i; });
      setReached(n);
    };
    const queue = () => { if (!frame) frame = requestAnimationFrame(draw); };
    draw();
    addEventListener('scroll', queue, { passive: true });
    addEventListener('resize', queue);
    return () => { cancelAnimationFrame(frame); removeEventListener('scroll', queue); removeEventListener('resize', queue); };
  }, [geo]);

  return (
    <div ref={box} className="relative mt-16 md:mt-28">
      {geo.d && (
        <svg aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-visible" width={geo.w} height={geo.h} viewBox={`0 0 ${geo.w} ${geo.h}`} fill="none">
          {/* the route, faint, then the live pipe over it */}
          <path d={geo.d} stroke="currentColor" className="text-foreground/20" strokeWidth="1" strokeDasharray="5 7" />
          <path ref={pipe} d={geo.d} stroke="rgb(26 26 23 / .38)" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" style={{ strokeDashoffset: 99999 }} />
        </svg>
      )}
      <ol className="relative flex flex-col gap-20 md:gap-[9vw]">
        {projects.map((x, i) => (
          <Stop key={x.slug} x={x} n={first + i} right={i % 2 === 1} lit={i <= reached} valueLabel={valueLabel} cta={cta} />
        ))}
      </ol>
    </div>
  );
}

function Stop({ x, n, right, lit, valueLabel, cta }: { x: LocalizedProject; n: number; right: boolean; lit: boolean; valueLabel: string; cta: string }) {
  return (
    <li className={`grid grid-cols-[22px_1fr] md:grid-cols-12 gap-x-4 md:gap-x-8 md:items-center ${lit ? styles.lit : ''}`}>
      {/* phones: the valve on the rail, level with the photo's top */}
      <span className="md:hidden relative">
        <span data-valve="rail" aria-hidden="true" className={`${styles.valve} absolute left-1/2 top-6 -translate-x-1/2 -translate-y-1/2`} />
      </span>
      <div className={`md:col-span-6 ${right ? 'md:col-start-7 md:row-start-1' : 'md:col-start-1'}`}>
        <div className={`${styles.frame} ${right ? styles.tiltRight : styles.tiltLeft}`}>
          <span data-valve="top" aria-hidden="true" className={`${styles.valve} hidden md:block absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 z-10`} />
          <Link href={`/projects/${x.slug}`} className="group block focus-ring rounded-[14px]" tabIndex={-1} aria-hidden="true">
            <div className="relative overflow-clip rounded-[12px] md:rounded-[16px] bg-muted aspect-[4/3] shadow-[0_30px_60px_-30px_rgba(26,26,23,.45)]">
              <Image src={x.image} alt="" fill sizes="(min-width: 768px) 46vw, 90vw" className="object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-[1.04]" />
              <span className="absolute top-4 start-4 inline-flex items-center gap-2 h-7 px-2.5 rounded-full bg-black/35 backdrop-blur-md border border-white/15 text-[11px] font-medium text-card">
                <span className="w-[5px] h-[5px] rounded-full bg-accent" aria-hidden="true" />
                {x.category}
              </span>
            </div>
          </Link>
          <span data-valve="bottom" aria-hidden="true" className={`${styles.valve} hidden md:block absolute left-1/2 bottom-0 -translate-x-1/2 translate-y-1/2 z-10`} />
        </div>
      </div>
      <div className={`col-start-2 mt-6 md:mt-0 md:row-start-1 ${right ? 'md:col-start-1 md:col-span-5 md:text-end' : 'md:col-start-8 md:col-span-5'} ${styles.copy}`}>
        <span className={`block font-mono text-[12px] tabular-nums ${styles.count}`} dir="ltr">{String(n).padStart(2, '0')}</span>
        <h3 className="mt-3 type-display text-[26px] md:text-[clamp(28px,2.6vw,42px)] leading-[1.08] text-balance">
          <Link href={`/projects/${x.slug}`} className="hover:text-foreground/70 transition-colors focus-ring">{x.title}</Link>
        </h3>
        <p className="mt-3 text-[14px] md:text-[15px] font-medium text-foreground/60">{[x.client, x.location].filter(Boolean).join(' · ')}</p>
        {x.contractValue && (
          <p className="mt-6">
            <span className="block type-label text-foreground/50">{valueLabel}</span>
            <span className="block mt-1.5 type-display text-[30px] md:text-[38px] leading-none" dir="ltr">{x.contractValue}</span>
          </p>
        )}
        <Link href={`/projects/${x.slug}`} className={`group mt-7 inline-flex items-center gap-3 type-action focus-ring ${right ? 'md:flex-row-reverse' : ''}`}>
          <ArrowCircle className="bg-foreground text-card transition-colors duration-300 group-hover:bg-accent" />
          {cta}
        </Link>
      </div>
    </li>
  );
}
