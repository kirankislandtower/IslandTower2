'use client';

import flow from './flow.module.css';
import Part from '../engineering/Part';

import { useRef, useState } from 'react';
import EvServices from '../home/EvServices';
import { m as motion, useInView, useScroll, useTransform } from 'framer-motion';
import { useLocale, useTranslations } from 'next-intl';
import HomeHeading from '@/components/era/HomeHeading';
import ScrollWords from '@/components/page/ScrollWords';
import { DECO, DecoFan, FRAME, Photo, Pill, useReducedMotion } from './kit';

export function EraIntro() {
  const t = useTranslations('Era.intro');
  const reduce = useReducedMotion();
  const rtl = useLocale() === 'ar';
  // As the section scrolls up into view, the heading glides in from its
  // side and the diagram from the other, both fading up, meeting in place
  // by the time the row is a third of the way up the screen
  const row = useRef<HTMLDivElement>(null);
  const { scrollYProgress: p } = useScroll({ target: row, offset: ['start end', 'start 35%'] });
  const side = rtl ? -1 : 1;
  const fromStart = useTransform(p, [0, 1], [`${-14 * side}vw`, '0vw']);
  const fromEnd = useTransform(p, [0, 1], [`${14 * side}vw`, '0vw']);
  const fade = useTransform(p, [0, 0.75], [0, 1]);
  // The section slides up over the end of the hero as a rounded sheet, not a hard cut
  return (
    <section data-section="who" className="relative z-10 -mt-[9svh] rounded-t-[28px] md:rounded-t-[44px] shadow-[0_-28px_60px_-24px_rgba(20,20,22,.55)] bg-background text-foreground pt-20 md:pt-28 pb-4 overflow-clip">
      <div className={FRAME}>
        <div ref={row} className="grid md:grid-cols-[1.9fr_1fr] items-end gap-7 md:gap-[3vw]">
          <motion.h2 style={reduce ? undefined : { x: fromStart, opacity: fade }}
            className={`${DECO} min-w-0 text-[13vw] md:text-[8.25vw] !tracking-[-0.045em] rtl:leading-[1.28] text-balance`}>
            <HomeHeading text={t('title')} />
          </motion.h2>
          <motion.div style={reduce ? undefined : { x: fromEnd, opacity: fade }}>
            <NetworkSection />
          </motion.div>
        </div>
        <EvServices />
      </div>
    </section>
  );
}

// A section through the street, with the supply and return traced in order.
function NetworkSection() {
  const t = useTranslations('Era.intro');
  const ref = useRef<SVGSVGElement>(null);
  const seen = useInView(ref, { once: true });
  return (
    <figure className="md:pb-[.5vw]">
      <svg ref={ref} viewBox="0 0 360 134" fill="none" stroke="currentColor" strokeWidth="1.2"
        aria-hidden="true" className="w-full rtl:-scale-x-100">
        <path d="M0 94H360 M0 100H360" opacity=".4" />
        <path d="M13 94V61H79V94 M19 61V48H44V61 M48 61V48H73V61 M22 48V45H41V48 M51 48V45H70V48" />
        {[31, 60].map(x => (
          <g key={x}>
            <circle cx={x} cy="78" r="10" />
            <path d={`M${x} 71v14m-6-10 12 6m-12 0 12-6`} opacity=".55" />
          </g>
        ))}
        <path d="M277 94V34H292V17H299V10H320V17H327V51H346V94 M292 34V94 M327 51V94" />
        <g opacity=".48">
          {Array.from({ length: 11 }, (_, i) => <path key={i} d={`M297 ${23+i*6}h25`} />)}
          <path d="M282 40V89 M287 40V89 M333 56V89 M340 56V89 M102 91H257" />
          <path d="M103 85H257" strokeDasharray="10 6" />
        </g>
        <path d="M46 90V110Q46 114 50 114H301Q305 114 305 110V86 M315 86V120Q315 124 311 124H40Q36 124 36 120V90" opacity=".22" />
        <g stroke="var(--color-accent)" strokeWidth="2" strokeLinecap="round" className={seen ? flow.trace : ''}>
          <path pathLength="1" d="M46 90V110Q46 114 50 114H301Q305 114 305 110V86" />
          <path pathLength="1" d="M315 86V120Q315 124 311 124H40Q36 124 36 120V90" />
        </g>
      </svg>
      <figcaption className="mt-3 flex justify-between text-[11px] lg:text-xs rtl:text-sm font-medium uppercase tracking-[.09em] text-muted-foreground">
        <span>{t('plant')}</span><span>{t('mains')}</span><span>{t('building')}</span>
      </figcaption>
    </figure>
  );
}

// The chain, said once in copper capitals in the middle of the page, over
// the Deco fan; the words turn from faint to full as it is read
export function EraStatement() {
  const t = useTranslations('Era');
  return (
    <section className="relative bg-muted pt-20 md:pt-28 pb-40 md:pb-56 overflow-hidden">
      <DecoFan className="absolute inset-x-0 bottom-0 w-full h-full" />
      <div className={`${FRAME} relative flex justify-center`}>
        <ScrollWords
          text={t('statement')}
          className="font-deco uppercase font-light text-center text-muted-foreground text-[26px] sm:text-[34px] md:text-[clamp(34px,3.1vw,52px)] leading-[1.18] max-w-[30ch]"
        />
      </div>
    </section>
  );
}

const capabilities = [
  { key: 'mains', image: '/images/scenes/mains.webp' },
  { key: 'chambers', image: '/images/scenes/single-valve-chamber.webp' },
  { key: 'connections', image: '/images/home/ets-valves.jpg' },
] as const;

export function EraEngineering() {
  const t = useTranslations('Era.engineering');
  const stats = useTranslations('Home2.deliver');
  const [active, setActive] = useState(0);
  return (
    <section id="engineering" data-section="engineering" aria-labelledby="engineering-title"
      className={`${FRAME} bg-foreground text-white py-14 md:py-24 scroll-mt-20`}>
      <div className="flex items-center justify-between gap-3 mb-8 md:mb-14">
        <h2 id="engineering-title" className={`font-serif font-light uppercase tracking-tight text-[10vw] md:text-[7vw] rtl:leading-tight`}>
          <HomeHeading text={t('title')} />
        </h2>
        <Part kind="elbow" className="w-[20vw] md:w-[15vw] max-w-[250px] shrink-0" />
        <div className="hidden md:block"><Pill href="/services" tone="ivory">{t('cta')} ↗</Pill></div>
      </div>
      <div className="grid md:grid-cols-[1.25fr_1fr] gap-7 md:gap-[6vw] items-center">
        <div data-fade="mobile" className={`${flow.unveil} relative overflow-clip aspect-[3/2] md:aspect-[5/4]`}>
          <div className={`absolute inset-0 ${flow.photo}`}>
            {capabilities.map(({ key, image }, i) => (
              <Photo key={key} src={image} sizes="(min-width:768px) 55vw, 100vw"
                className={`${flow.frame} ${active === i ? flow.selected : 'motion-reduce:hidden'}`} />
            ))}
          </div>
          <div aria-hidden="true" dir="ltr" className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/60 to-transparent px-6 pb-5 pt-14 text-sm tracking-widest tabular-nums">
            0{active + 1} / 03
            <div className="mt-3 h-px bg-white/30">
              <div className="h-full bg-white origin-left motion-safe:transition-transform duration-700"
                style={{ transform: `scaleX(${(active + 1) / capabilities.length})` }} />
            </div>
          </div>
        </div>
        <div className="border-t border-white/25">
          {capabilities.map(({ key }, i) => (
            <div key={key} className="border-b border-white/25">
              <h3 data-fade="mobile" data-fade-delay="0">
                <button type="button" onClick={() => setActive(i)} aria-expanded={active === i}
                  aria-disabled={active === i} aria-controls={`engineering-${key}`}
                  className="flex w-full items-center text-start gap-4 py-5 lg:py-7 focus-ring">
                  <span className={`text-xs tabular-nums ${active === i ? 'text-red-400' : 'text-white/60'}`} dir="ltr">0{i + 1}</span>
                  <span className="font-serif text-[clamp(25px,2.7vw,54px)] leading-tight">{t(key)}</span>
                  <span aria-hidden="true" className="relative ms-auto size-5 shrink-0 grid place-items-center">
                    <span className="absolute w-4 h-px bg-current" />
                    <span className={`absolute w-4 h-px bg-current motion-safe:transition-transform duration-500 ${active === i ? 'rotate-0' : 'rotate-90'}`} />
                  </span>
                </button>
              </h3>
              <div id={`engineering-${key}`} aria-hidden={active !== i}
                className={`grid motion-safe:transition-[grid-template-rows] duration-500 ${active === i ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
                <div className="overflow-hidden">
                  <p data-fade="mobile" data-fade-delay=".14" className="ps-8 pb-7 text-white/80 leading-relaxed max-w-[42ch]">{t(`${key}Text`)}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <dl className="grid grid-cols-2 md:grid-cols-4 gap-7 mt-14 md:mt-24 pt-9 border-t border-white/25">
        {[1,2,3,4].map(i=><div key={i} data-fade="mobile" className="flex flex-col-reverse justify-end gap-2">
          <dt className="text-white/70 text-sm">{stats('n'+i)}</dt>
          <dd className="font-serif font-light text-[clamp(25px,3.5vw,75px)] tracking-tight">{stats('v'+i)}</dd>
        </div>)}
      </dl>
      <div data-fade="mobile" className="mt-8 md:hidden"><Pill href="/services" tone="ivory">{t('cta')} ↗</Pill></div>
    </section>
  );
}
