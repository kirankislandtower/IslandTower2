'use client';

import { useWideViewport } from './Parallax';
import GrowText from '@/components/page/GrowText';

import flow from '../era/flow.module.css';
import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import Image from 'next/image';
import { Label } from '@/components/home/ui';
import { FRAME, useReducedMotion } from '@/components/era/kit';

export default function ScatterHero({
  label, title, line, linkLabel, linkHref, video, poster, image, imagePosition = 'center', compact = false,
}: { label: string; title: string; line: string; linkLabel: string; linkHref: string; video?: string; poster?: string; image?: string; imagePosition?: string; compact?: boolean }) {
  const reduce = useReducedMotion();
  const wide = useWideViewport();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['0%', wide ? '46%' : '20%']);
  const scale = useTransform(scrollYProgress, [0, 1], [1, wide ? 1.08 : 1.03]);
  const lift = useTransform(scrollYProgress, [0, 1], [0, wide ? -82 : -26]);

  return (
    <section ref={ref} className="relative isolate overflow-clip bg-foreground text-white">
      <motion.div className="absolute inset-0 -z-20" style={reduce ? undefined : { y, scale }}>
        {(image || poster) && (
          <Image src={(image || poster) as string} alt="" fill priority sizes="100vw" className="object-cover" style={{ objectPosition: imagePosition }} />
        )}
        {video && !reduce && (
          <video autoPlay muted loop playsInline preload="auto" poster={poster || image} className="absolute inset-0 w-full h-full object-cover" aria-hidden="true">
            {video.endsWith('.mp4') ? (
              <source src={video} type="video/mp4" />
            ) : (
              <>
                <source src={`${video}-720.mp4`} type="video/mp4" media="(max-width: 767px)" />
                <source src={`${video}-1080.mp4`} type="video/mp4" />
              </>
            )}
          </video>
        )}
      </motion.div>
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/35 to-black/20" />
      <div className={`${FRAME} min-h-[100svh] flex flex-col justify-end pt-32 pb-10 md:pb-14 gap-10 md:gap-[5svh]`}>
        <motion.div style={reduce ? undefined : { y: lift }}>
          <Label light>{label}</Label>
          <h1 className={`mt-6 font-deco uppercase font-light tracking-[-0.035em] leading-[0.95] rtl:leading-[1.3] ${compact ? 'text-[11vw] md:text-[min(8vw,13svh)]' : 'text-[15vw] md:text-[min(10.5vw,15svh)] md:rtl:text-[min(10vw,12svh)]'}`}>
            {title.split('|').map((part, i, parts) => (
              <GrowText key={i} text={part.trim() + (i < parts.length - 1 ? ' ' : '')} delay={i * .115} />
            ))}
          </h1>
        </motion.div>
        <div className="flex flex-col-reverse gap-6 md:flex-row md:items-center justify-between relative pt-6">
          <span aria-hidden="true" className={`absolute inset-x-0 top-0 h-px bg-white/45 ${flow.rule}`} />
          <a href={linkHref} className="group inline-flex w-fit items-center gap-4 uppercase tracking-widest text-xs focus-ring">
            <span aria-hidden="true" className="grid place-items-center size-12 rounded-full border border-white/60 group-hover:bg-white group-hover:text-black transition-colors">
              <svg className="motion-safe:transition-transform group-hover:translate-y-1 group-focus-visible:translate-y-1" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M10 2v15m-6-6 6 6 6-6"/></svg>
            </span>
            {linkLabel}
          </a>
          <p className="max-w-[43ch] md:me-14 text-base md:text-xl leading-snug text-pretty">{line}</p>
        </div>
      </div>
    </section>
  );
}
