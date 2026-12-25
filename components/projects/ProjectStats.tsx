'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import { FRAME } from '@/components/era/kit';
import SoftForm from '@/components/page/SoftForm';
import styles from './project-stats.module.css';

// Under the Projects hero: four figures that count up once as they arrive,
// on hairlines, then the clients' marks in grey that take their colour on
// hover. Figures come from the project data, not typed in by hand.
export type Stat = { value: number; label: string; prefix?: string; suffix?: string; from?: number; year?: boolean };

export default function ProjectStats({ stats, clientsLabel, marks }: { stats: Stat[]; clientsLabel: string; marks: string[] }) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const nums = Array.from(el.querySelectorAll<HTMLElement>('[data-to]'));
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    // years are written without a thousands comma
    const show = (n: HTMLElement, v: number) => { n.textContent = n.dataset.year !== undefined ? String(Math.round(v)) : Math.round(v).toLocaleString('en-US'); };
    if (still) { nums.forEach((n) => show(n, Number(n.dataset.to))); return; }
    nums.forEach((n) => show(n, Number(n.dataset.from)));
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const tick = (t: number) => {
        const k = Math.min(1, (t - t0) / 1600);
        const ease = 1 - Math.pow(1 - k, 4);
        nums.forEach((n) => { const a = Number(n.dataset.from), b = Number(n.dataset.to); show(n, a + (b - a) * ease); });
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, { rootMargin: '0px 0px -15% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={box} className={`${FRAME} relative isolate overflow-clip pt-16 md:pt-24 pb-10 md:pb-14`}>
      <SoftForm variant="arc" side="right" />
      <dl className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10">
        {stats.map((s) => (
          <div key={s.label} className="border-t border-foreground/15 pt-5">
            <dd className="type-display text-[clamp(2.6rem,5vw,5.4rem)] leading-none lining-nums tabular-nums" dir="ltr">
              {s.prefix && <span className="text-[.42em] align-top me-2 text-foreground/55">{s.prefix}</span>}
              <span data-to={s.value} data-from={s.from ?? 0} data-year={s.year ? '' : undefined}>{s.year ? s.value : s.value.toLocaleString('en-US')}</span>
              {s.suffix && <span className="text-foreground/55">{s.suffix}</span>}
            </dd>
            <dt className="mt-4 type-label text-foreground/55">{s.label}</dt>
          </div>
        ))}
      </dl>
      <div className="mt-16 md:mt-20 flex flex-col md:flex-row md:items-center gap-6 md:gap-12">
        <span className="type-label text-foreground/50 shrink-0">{clientsLabel}</span>
        <ul className="flex-1 grid grid-cols-5 items-center gap-x-4 md:gap-x-10 isolate">
          {marks.map((m) => (
            <li key={m} className={`${styles.mark} relative h-11 md:h-14`}>
              <Image src={`/images/clients/${m}.jpg`} alt="" fill sizes="120px" className="object-contain mix-blend-multiply" />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
