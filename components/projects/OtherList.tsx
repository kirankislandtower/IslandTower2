'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import { ArrowCircle } from '@/components/home/ui';
import type { LocalizedProject } from '@/lib/projects';
import styles from './other-list.module.css';

// The smaller projects as an editorial index: one row each, set large. On a
// mouse, the row's photograph appears and follows the pointer; on touch,
// each row carries its photograph inline.
export default function OtherList({ projects }: { projects: LocalizedProject[] }) {
  const box = useRef<HTMLDivElement>(null);
  const float = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<number | null>(null);

  useEffect(() => {
    const el = box.current;
    const card = float.current;
    if (!el || !card || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    let x = 0, y = 0, tx = 0, ty = 0, frame = 0;
    const step = () => {
      x += (tx - x) * 0.16;
      y += (ty - y) * 0.16;
      card.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) rotate(${(tx - x) * 0.04}deg)`;
      frame = Math.abs(tx - x) + Math.abs(ty - y) > 0.3 ? requestAnimationFrame(step) : 0;
    };
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      tx = e.clientX - r.left;
      ty = e.clientY - r.top;
      if (!frame) frame = requestAnimationFrame(step);
    };
    el.addEventListener('pointermove', move);
    return () => { el.removeEventListener('pointermove', move); cancelAnimationFrame(frame); };
  }, []);

  return (
    <div ref={box} className="relative" onPointerLeave={() => setHover(null)}>
    <ul className={`${styles.list} border-t border-foreground/15`}>
      {projects.map((x, i) => (
        <li key={x.slug} onPointerEnter={() => setHover(i)} className="border-b border-foreground/15">
          <Link href={`/projects/${x.slug}`} className={`${styles.row} group focus-ring`}>
            <span className="font-mono text-[12px] tabular-nums text-foreground/45 pt-2" dir="ltr">{String(i + 1).padStart(2, '0')}</span>
            <span className={`${styles.thumb} block md:hidden`}>
              <Image src={x.image} alt="" fill sizes="40vw" className="object-cover" />
            </span>
            <span className="min-w-0 col-start-2 md:col-start-auto">
              <span className={`${styles.title} block type-display text-[clamp(1.7rem,3.4vw,3.6rem)] leading-[1.05] text-balance`}>{x.title}</span>
              <span className="mt-2 block text-[14px] font-medium text-foreground/55">{[x.client, x.location].filter(Boolean).join(' · ')}</span>
            </span>
            <span className="hidden md:block type-label text-foreground/50 text-end pt-3">{x.category}</span>
            <ArrowCircle className="hidden md:inline-flex mt-2 bg-foreground text-card transition-colors duration-300 group-hover:bg-accent" />
          </Link>
        </li>
      ))}
    </ul>
      <div ref={float} aria-hidden="true" className={`${styles.float} ${hover !== null ? styles.on : ''}`}>
        {projects.map((x, i) => (
          <Image key={x.slug} src={x.image} alt="" fill sizes="360px" className={`object-cover ${styles.shot} ${hover === i ? styles.shown : ''}`} />
        ))}
      </div>
    </div>
  );
}
