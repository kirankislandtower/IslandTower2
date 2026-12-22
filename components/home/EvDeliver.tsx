'use client';

import HomeHeading from '@/components/era/HomeHeading';

import { useRef, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, m as motion, useTransform } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { EASE, Label, Pill, Rise, SERIF, Drift, useStackUnder } from './ui';
import { FRAME, useReducedMotion } from '../era/kit';

// What we deliver: an accordion of the four things we build, with the
// photograph for the open one on the right, and a frosted card of our real
// numbers laid over it.
const ITEMS = [
  { k: 'i1', img: '/images/scenes/pipe-alignment.webp' },
  { k: 'i2', img: '/images/home/flushing-skid.webp' },
  { k: 'i3', img: '/images/home/ets-exchanger.webp' },
  { k: 'i4', img: '/images/home/maintenance-inspection.webp' },
] as const;

export default function EvDeliver() {
  const t = useTranslations('Home2.deliver');
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(0);
  const item = ITEMS[open];
  const alignTop = item.k === 'i1' || item.k === 'i4';
  // Stays pinned while the Safety section slides up over it, dimming a little
  const ref = useRef<HTMLElement>(null);
  const covered = useStackUnder(ref);
  const dim = useTransform(covered, (v) => v * 0.35);

  return (
    <section ref={ref} data-section="deliver" data-reveal="off" className={`relative z-0 bg-background text-foreground ${FRAME} pb-28 md:pb-48`}>
      <motion.div className="absolute inset-0 z-10 bg-foreground pointer-events-none" style={{ opacity: dim }} aria-hidden="true" />
      <div className="border-t border-foreground/[0.12] pt-5 grid lg:grid-cols-[0.85fr_1.15fr] gap-10 lg:gap-14 items-stretch">
        <div className="flex flex-col justify-between gap-12">
        <div>
          <Rise><Label>{t('label')}</Label></Rise>
          <h2 className={`${SERIF} mt-6 text-[40px] md:text-[clamp(42px,4.35vw,82px)] leading-[1.06] rtl:leading-[1.35] text-balance max-w-[16ch]`}><HomeHeading text={t('title')} /></h2>
          <Rise delay={0.12} className="mt-7"><Pill href="/projects">{t('cta')}</Pill></Rise>
        </div>
        {/* Accordion */}
        <ul>
          {ITEMS.map((it, i) => {
            const isOpen = i === open;
            return (
              <li key={it.k} className="border-t border-foreground/[0.12]">
                <button
                  type="button"
                  onClick={() => setOpen(i)}
                  aria-expanded={isOpen}
                  className={`flex items-center justify-between gap-3 w-full text-start py-4 text-lg lg:text-xl font-medium cursor-pointer transition-colors focus-ring ${isOpen ? 'text-foreground' : 'text-foreground/70 hover:text-foreground'}`}
                >
                  {t(`${it.k}Title`)}
                  <span aria-hidden="true" className={`relative grid place-items-center size-8 shrink-0 rounded-full border border-foreground/25 transition-colors ${isOpen ? 'bg-foreground text-card' : ''}`}>
                    <span className="absolute w-3 h-px bg-current" />
                    <span className={`absolute w-3 h-px bg-current motion-safe:transition-transform duration-500 ${isOpen ? '' : 'rotate-90'}`} />
                  </span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: reduce ? 0 : 0.45, ease: EASE }}
                      className="overflow-hidden"
                    >
                      <p className="pb-5 text-[15px] md:text-[16px] leading-[1.6] font-medium text-foreground/80 max-w-[44ch]">{t(`${it.k}Text`)}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>
        </div>

        {/* Photograph with the numbers card */}
        <div className="relative w-full min-w-0 min-h-[390px] sm:aspect-[4/3] lg:aspect-auto lg:min-h-[640px] overflow-clip rounded-[10px] bg-foreground">
          <AnimatePresence initial={false}>
            <motion.div
              key={item.img}
              className="absolute inset-0"
              initial={reduce ? false : { clipPath: "inset(100% 0 0 0)", scale: 1.09 }}
              animate={{ clipPath: "inset(0% 0 0 0)", scale: 1 }}
              exit={{ opacity: 1 }}
              transition={{ duration: reduce ? 0 : 0.85, ease: EASE }}
            >
              <Drift amount={alignTop ? 2 : 7}><Image src={item.img} alt={t(`${item.k}Title`)} fill sizes="(min-width: 1024px) 55vw, 100vw" className={alignTop ? 'object-cover object-top' : 'object-cover'} /></Drift>
            </motion.div>
          </AnimatePresence>
          <div className="absolute inset-0 bg-black/15" aria-hidden="true" />

          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-foreground via-foreground/80 to-transparent pt-24 p-5 md:p-8 text-white">
            <p className="text-xs tracking-widest uppercase">{t('cardTitle')}</p>
            <ul className="mt-4 grid grid-cols-2 gap-x-5 gap-y-4">
              {(['1', '2', '3', '4'] as const).map((n) => (
                <li key={n} className="flex flex-col-reverse items-start gap-1 border-t border-white/40 pt-3">
                  <span className="text-[13px] text-white/90">{t(`n${n}`)}</span>
                  <span className="font-serif text-xl sm:text-3xl tabular-nums leading-tight" dir="ltr">{t(`v${n}`)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
