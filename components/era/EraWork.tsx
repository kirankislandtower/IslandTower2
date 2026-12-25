'use client';

import HomeHeading from '@/components/era/HomeHeading';

import Image from 'next/image';
import flow from './flow.module.css';

import { useRef, useState } from 'react';
import { AnimatePresence, m as motion } from 'framer-motion';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { projects as allProjects, localizeProject, type Locale } from '@/lib/projects';
import { EASE, FRAME, Photo, Pill, Rise, RoundArrow, useReducedMotion } from './kit';

// The six live landmarks first, then the additional redesign projects.
const FEATURED = [
  'abu-dhabi-airport-chilled-water-network',
  'presidential-palace-abu-dhabi-chilled-water',
  'midfield-terminal-abu-dhabi-chilled-water-flushing',
  'jumeirah-village-triangle-district-cooling-phase-3',
  'al-shindagha-corridor-chilled-water',
  'dubai-beachfront-chilled-water-network',
  'jumeirah-village-south-district-cooling',
  'saadiyat-chilled-water-flushing',
  'dubai-airport-terminal-c3-fresh-air-plant',
];

export function EraProjects() {
  const t = useTranslations('Era.projects');
  const locale = useLocale() as Locale;
  const reduce = useReducedMotion();
  const landmarks = FEATURED.flatMap(slug => {
    const project = allProjects.find(item => item.slug === slug);
    return project ? [localizeProject(project, locale)] : [];
  });
  const [city, setCity] = useState('');
  const cities = Array.from(new Set(landmarks.map(item => item.location.split(/[,،]/)[0])));
  const list = city ? landmarks.filter(item => item.location.split(/[,،]/)[0] === city) : landmarks;
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  const go = (d: number) => { setDir(d); setI((v) => (v + d + list.length) % list.length); };
  const p = list[i];
  const start = useRef<{ x: number; y: number } | null>(null);
  const pad = (n: number) => String(n).padStart(2, '0');

  const forward = (dir > 0) !== (locale === 'ar');

  return (
    <section data-section="projects" aria-labelledby="landmarks" className={`${FRAME} bg-background text-foreground py-20 md:py-28`}>
      <div className="flex flex-wrap gap-5 justify-between items-end mb-8 md:mb-12">
        <div>
          <h2 id="landmarks" className="uppercase font-serif font-light text-[clamp(44px,6.6vw,118px)] tracking-[-0.04em] leading-none rtl:leading-tight">
            <HomeHeading text={t('title')} />
          </h2>
          <Rise><p className="mt-4 text-base md:text-lg text-muted-foreground max-w-[62ch]">{t('text')}</p></Rise>
        </div>
        <Pill href="/projects" tone="line">{t('all')} <span aria-hidden="true" className="ms-4 rtl:-scale-x-100">↗</span></Pill>
      </div>
      <div data-fade="mobile" className="flex gap-6 mb-5 border-b border-foreground/15" role="group" aria-label={locale === 'ar' ? 'الموقع' : 'Location'}>
        {['', ...cities].map(name => (
          <button key={name} type="button" aria-pressed={city===name}
            className="min-h-12 border-b border-transparent text-sm uppercase tracking-widest text-muted-foreground aria-pressed:text-foreground aria-pressed:border-accent focus-ring"
            onClick={()=>{ setI(0); setCity(name); }}>
            {name || (locale === 'ar' ? 'الكل' : 'All')}
          </button>
        ))}
      </div>
      <div data-fade="mobile" className="relative isolate overflow-clip bg-foreground text-white flex flex-col justify-between min-h-[460px] md:min-h-[clamp(490px,42vw,820px)] p-4 sm:p-5 md:p-[3vw]">
        <div className="absolute inset-0 -z-20 touch-pan-y cursor-grab active:cursor-grabbing"
          onPointerDown={event => { start.current = { x: event.clientX, y: event.clientY }; event.currentTarget.setPointerCapture(event.pointerId); }}
          onPointerCancel={() => { start.current = null; }}
          onPointerUp={event => {
            if (start.current === null) return;
            const dx = event.clientX - start.current.x;
            const dy = event.clientY - start.current.y;
            start.current = null;
            if (Math.abs(dx) > Math.max(50, Math.abs(dy))) go((dx < 0) !== (locale === 'ar') ? 1 : -1);
          }}>
          <AnimatePresence initial={false}>
            <motion.div key={p.slug} className="absolute inset-0"
              initial={reduce ? false : { clipPath: forward ? 'inset(0 0% 0 100%)' : 'inset(0 100% 0 0%)' }}
              animate={{ clipPath: 'inset(0 0% 0 0%)', zIndex: 1 }} exit={{ opacity: 1, zIndex: 0 }}
              transition={{ duration: reduce ? 0 : 0.85, ease: EASE }}>
              <motion.div className={`${flow.photo} absolute inset-0 pointer-events-none`} initial={reduce ? false : { scale: 1.12 }} animate={{ scale: 1 }} transition={{ duration: 1.25, ease: EASE }}>
                <Photo src={p.image} alt={p.title} sizes="90vw" />
              </motion.div>
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="absolute inset-0 -z-10 pointer-events-none bg-[linear-gradient(to_top,rgba(9,11,12,.92),rgba(9,11,12,.70)_32%,transparent_69%,rgba(9,11,12,.5))]" />
        <div className="flex items-center gap-4 pointer-events-none" dir="ltr">
          <span className="tabular-nums tracking-widest text-xs">{pad(i + 1)} / {pad(list.length)}</span>
          <div className="w-28 h-[2px] bg-white/35">
            <motion.div className="h-full bg-white origin-left" initial={false}
              animate={{ scaleX: (i + 1) / list.length }} transition={{ duration: reduce ? 0 : 0.6, ease: EASE }} />
          </div>
        </div>
        <div className="flex flex-col lg:flex-row gap-6 lg:items-end justify-between pointer-events-none mt-20">
          <div data-fade="mobile" data-fade-delay=".14" aria-live="polite" aria-atomic="true" className="max-w-[45rem] lg:max-w-[55vw] min-w-0">
            <motion.div key={p.slug} initial={reduce ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }} transition={{ duration: reduce ? 0 : .6, ease: EASE }}>
              <p className="flex items-center gap-3 text-[11px] md:text-xs uppercase tracking-widest">
                <span className="size-2 rounded-full bg-accent" />{p.category}
              </p>
              <h3 className="mt-3 font-serif text-[clamp(36px,4.8vw,96px)] leading-[1.06] rtl:leading-tight tracking-[-0.03em] text-balance">
                {p.title.split(/\s[—–-]\s/)[0]}
              </h3>
              <p className="mt-3 text-white/85 text-sm md:text-base">{[p.client?.replace(/\s*\(.*\)\s*/, ''), p.location].filter(Boolean).join(', ')}</p>
            </motion.div>
          </div>
          <div className="flex items-center justify-between gap-3 w-full lg:w-auto shrink-0 pointer-events-auto">
            <Link href={`/projects/${p.slug}`} className="group inline-flex gap-3 items-center h-12 px-3 sm:px-5 bg-white text-foreground type-action rounded-full hover:bg-accent hover:text-white transition-colors focus-ring">
              {t('view')} <span aria-hidden="true" className="rtl:-scale-x-100 motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5">↗</span>
            </Link>
            <div className="flex gap-2">
              {([-1, 1] as const).map(d => (
                <RoundArrow key={d} dir={d} onClick={() => go(d)} label={t(d === 1 ? 'next' : 'prev')}
                  className="!size-11 sm:!size-12 !border-white/50 !text-white hover:!bg-white hover:!text-foreground" />
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="hidden md:grid grid-cols-9 gap-2 mt-3">
        {list.map((item, index) => (
          <button key={item.slug} type="button" aria-label={item.title} aria-pressed={index === i}
            onClick={() => go(index - i)}
            className="group relative aspect-[2/1] overflow-hidden focus-ring">
            <Image src={item.image} alt="" fill sizes="10vw"
              className="object-cover opacity-55 group-hover:opacity-100 group-aria-pressed:opacity-100 motion-safe:transition-all duration-500 motion-safe:group-hover:scale-105" />
            <span className="absolute bottom-0 inset-x-0 h-1 bg-accent scale-x-0 group-aria-pressed:scale-x-100 motion-safe:transition-transform duration-500" />
          </button>
        ))}
      </div>
    </section>
  );
}
