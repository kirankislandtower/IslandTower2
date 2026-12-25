'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import { ArrowCircle, Label } from '@/components/home/ui';
import type { LocalizedProject } from '@/lib/projects';
import styles from './drawn-to-built.module.css';

// From drawing to handover: each project holds on screen as a white line
// drawing, traced from its own photograph, then the photograph sweeps across
// it behind a red scan line and the project's details come up. The traced
// drawings live in /images/project-wireframes under the photo's file name.
export const wireframeFor = (image: string) => image.replace('/project-illustrations/', '/project-wireframes/');

type Copy = { label: string; title: string; text: string; fig: string; valueLabel: string; cta: string };

export default function DrawnToBuilt({ projects, copy }: { projects: LocalizedProject[]; copy: Copy }) {
  return (
    <section className={`${styles.section} bg-[#121311] text-card`} aria-label={copy.title}>
      <div className="px-[18px] md:px-6 lg:px-8 pt-24 md:pt-36 pb-10 md:pb-16 grid md:grid-cols-12 gap-x-6 gap-y-6 items-end">
        <div className="md:col-span-7">
          <Label light>{copy.label}</Label>
          <h2 className="mt-5 type-display text-[clamp(2.4rem,5vw,6.4rem)] leading-[1.02] text-balance">{copy.title}</h2>
        </div>
        <p className="md:col-span-4 md:col-start-9 text-[15px] md:text-[17px] leading-[1.55] text-card/65 max-w-[42ch]">{copy.text}</p>
      </div>
      {projects.map((x, i) => (
        <Stage key={x.slug} x={x} i={i} count={projects.length} copy={copy} />
      ))}
    </section>
  );
}

function Stage({ x, i, count, copy }: { x: LocalizedProject; i: number; count: number; copy: Copy }) {
  const stage = useRef<HTMLDivElement>(null);
  const tall = /jvt-tank|mep-corridor/.test(x.image);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const set = (w: number, q: number, c: number) => {
      el.style.setProperty('--w', w.toFixed(4));
      el.style.setProperty('--q', q.toFixed(4));
      el.style.setProperty('--c', c.toFixed(4));
    };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { set(1, 1, 1); return; }
    const clamp = (v: number) => Math.min(1, Math.max(0, v));
    const ease = (v: number) => 1 - Math.pow(1 - v, 3);
    let frame = 0;
    const draw = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const run = r.height - innerHeight;
      // the drawing draws itself while the frame slides up into place;
      // once it holds, the photograph sweeps across and the details follow
      const arrive = clamp(1 - r.top / innerHeight);
      const p = run > 0 ? clamp(-r.top / run) : 1;
      set(ease(clamp((arrive - 0.25) / 0.7)), ease(clamp((p - 0.08) / 0.55)), clamp((p - 0.62) / 0.2));
    };
    const queue = () => { if (!frame) frame = requestAnimationFrame(draw); };
    draw();
    addEventListener('scroll', queue, { passive: true });
    addEventListener('resize', queue);
    return () => { cancelAnimationFrame(frame); removeEventListener('scroll', queue); removeEventListener('resize', queue); };
  }, []);

  return (
    <div ref={stage} className={styles.stage}>
      <div className={styles.pin}>
        <div className={`${styles.frame} ${tall ? styles.tall : styles.wide}`}>
          <Image src={wireframeFor(x.image)} alt="" fill sizes="(min-width: 768px) 80vw, 100vw" className={`${styles.wire} object-cover`} />
          <Image src={x.image} alt={x.title} fill sizes="(min-width: 768px) 80vw, 100vw" className={`${styles.photo} object-cover`} />
          <span aria-hidden="true" className={styles.scan} />
          <span aria-hidden="true" className={`${styles.fig} font-mono`} dir="ltr">{copy.fig} {String(i + 1).padStart(2, '0')}</span>
        </div>
        <Link href={`/projects/${x.slug}`} className={`${styles.card} group focus-ring`}>
          <span className="type-label text-card/55">{x.category}</span>
          <span className="block mt-2 type-display text-[22px] md:text-[28px] leading-[1.1]">{x.title}</span>
          <span className="block mt-2 text-[13px] md:text-[14px] font-medium text-card/60">{[x.client, x.location].filter(Boolean).join(' · ')}</span>
          <span className="mt-4 flex items-end justify-between gap-4">
            {x.contractValue ? (
              <span>
                <span className="block type-label text-card/45">{copy.valueLabel}</span>
                <span className="block mt-1 type-display text-[22px] md:text-[26px] leading-none" dir="ltr">{x.contractValue}</span>
              </span>
            ) : <span />}
            <span className="inline-flex items-center gap-2 type-action">
              {copy.cta}
              <ArrowCircle className="bg-accent text-white transition-transform duration-500 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
            </span>
          </span>
        </Link>
        <span aria-hidden="true" className={`${styles.counter} font-mono`} dir="ltr">
          {String(i + 1).padStart(2, '0')} <span className="text-card/35">/ {String(count).padStart(2, '0')}</span>
        </span>
      </div>
    </div>
  );
}
