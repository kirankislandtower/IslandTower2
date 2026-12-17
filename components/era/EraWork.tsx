'use client';

import GrowText from '@/components/page/GrowText';

import Image from 'next/image';
import flow from './flow.module.css';

import { useRef, useState } from 'react';
import Drawing, { type DrawingKey } from './Drawings';
import { AnimatePresence, motion } from 'framer-motion';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { projects as allProjects, localizeProject, type Locale } from '@/lib/projects';
import { DECO, EASE, FRAME, Photo, Pill, Rise, RoundArrow, useReducedMotion } from './kit';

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
  const list = FEATURED.flatMap(slug => {
    const project = allProjects.find(item => item.slug === slug);
    return project ? [localizeProject(project, locale)] : [];
  });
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
          <h2 id="landmarks" className="font-serif font-light text-[clamp(44px,6.6vw,118px)] tracking-[-0.04em] leading-none rtl:leading-tight">
            <GrowText text={t('title')} />
          </h2>
          <Rise><p className="mt-4 text-base md:text-lg text-muted-foreground max-w-[62ch]">{t('text')}</p></Rise>
        </div>
        <Pill href="/projects" tone="line">{t('all')} <span aria-hidden="true" className="ms-4 rtl:-scale-x-100">↗</span></Pill>
      </div>
      <div className="relative isolate overflow-clip bg-foreground text-white flex flex-col justify-between min-h-[460px] md:min-h-[clamp(490px,42vw,820px)] p-4 sm:p-5 md:p-[3vw]">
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
          <div aria-live="polite" aria-atomic="true" className="max-w-[45rem] lg:max-w-[55vw] min-w-0">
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
            <Link href={`/projects/${p.slug}`} className="group inline-flex gap-3 items-center h-12 px-3 sm:px-5 bg-white text-foreground text-sm rounded-full hover:bg-accent hover:text-white transition-colors focus-ring">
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

const SITE: { k: string; art: DrawingKey; image: string }[] = [
  { k: 'i1', art: 'trench', image: '/images/site/large-diameter-pipe-install.jpg' },
  { k: 'i2', art: 'chamber', image: '/images/projects/shindagha-valve-chamber-formwork.jpg' },
  { k: 'i3', art: 'flushing', image: '/images/home/flushing-pumps.jpg' },
  { k: 'i4', art: 'ets', image: '/images/home/ets-valves.jpg' },
  { k: 'i5', art: 'plant', image: '/images/home/plant-room.jpg' },
];

export function EraSite() {
  const t = useTranslations('Era.site');
  const [active, setActive] = useState(0);
  const selected = SITE[active];
  return (
    <section data-section="site" aria-labelledby="site-title" className={`${FRAME} bg-[#171918] text-white py-16 md:py-24`}>
      <div className="grid lg:grid-cols-[1fr_1.36fr] gap-x-[6vw] gap-y-8">
        <div>
          <p className="text-xs uppercase tracking-widest flex items-center gap-3"><span className="size-1.5 rounded-full bg-accent"/>{t('sub')}</p>
          <h2 id="site-title" className={`${DECO} text-[15vw] md:text-[8vw] mt-6 rtl:leading-tight`}>
            <GrowText text={t('title')} />
          </h2>
          <p className="mt-5 text-base md:text-lg leading-relaxed text-white/70 max-w-[42ch]">{t('text')}</p>
        </div>
        <div id="site-photo" className={`${flow.unveil} relative isolate aspect-[5/4] lg:aspect-auto lg:col-start-2 lg:row-start-1 lg:row-span-2 overflow-clip`}>
          <div className={`absolute inset-0 ${flow.photo}`}>
            {SITE.map(({ image, k }, index) => (
              <Photo key={k} src={image} sizes="(min-width:1024px) 50vw, 90vw"
                className={`${flow.frame} ${active === index ? flow.selected : 'motion-reduce:hidden'}`} />
            ))}
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
          <div className="absolute bottom-4 inset-x-4 md:bottom-7 md:inset-x-7 flex justify-between items-end gap-4">
            <p className="uppercase tracking-widest text-xs text-white"><span dir="ltr" className="block mb-2 text-white/75">0{active + 1} / 0{SITE.length}</span>{t(selected.k)}</p>
            <Drawing key={selected.k} k={selected.art} tone="light" className="shrink-0 bg-background p-2 md:p-4 w-[24%] aspect-[4/5]" />
          </div>
        </div>
        <ul className="border-t border-white/25">
          {SITE.map(({ k }, index) => (
            <li key={k} className="border-b border-white/25">
              <button type="button" onClick={() => setActive(index)} aria-pressed={active === index} aria-controls="site-photo"
                className="group relative flex w-full items-center gap-4 md:gap-6 py-4 md:py-5 text-start text-white/60 hover:text-white aria-pressed:text-white transition-colors focus-ring">
                <span aria-hidden="true" className="absolute inset-x-0 -bottom-px h-px bg-accent origin-left rtl:origin-right scale-x-0 group-aria-pressed:scale-x-100 motion-safe:transition-transform duration-700" />
                <span className="text-xs tabular-nums group-aria-pressed:text-red-400" dir="ltr">0{index + 1}</span>
                <span className="font-serif text-[clamp(25px,2.5vw,54px)] leading-tight tracking-tight motion-safe:transition-transform duration-500 motion-safe:group-aria-pressed:translate-x-1 rtl:motion-safe:group-aria-pressed:-translate-x-1">{t(k)}</span>
                <span aria-hidden="true" className="ms-auto rtl:-scale-x-100 text-xl group-aria-pressed:text-red-400">→</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
