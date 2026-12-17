'use client';

import GrowText from '@/components/page/GrowText';

import { useRef } from 'react';
import flow from '../era/flow.module.css';
import Image from 'next/image';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { Label, Pill, Rise, SERIF } from './ui';
import { FRAME, useReducedMotion } from '../era/kit';

export default function EvApproach() {
  const t = useTranslations('Home2.approach');
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['-7%', '7%']);

  return (
    <section id="approach" data-section="approach" aria-labelledby="approach-title" className="bg-background text-foreground pb-20 md:pb-32">
      <div ref={ref} className={`${flow.expand} relative isolate overflow-hidden bg-foreground text-white ${FRAME} flex flex-col justify-end min-h-[clamp(460px,44vw,780px)] py-9 md:py-14`}>
        <motion.div className="absolute inset-x-0 -inset-y-[9%] -z-20" style={{ y: reduce ? 0 : y }}>
          <Image src="/images/home/cooling-engineers-v2.webp" alt="" fill sizes="100vw"
            className="object-cover object-[88%_center] md:object-[80%_center] rtl:-scale-x-100" />
        </motion.div>
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-black/90 via-black/35 to-black/45 md:bg-gradient-to-r md:from-black/55 md:via-black/25 md:to-transparent rtl:-scale-x-100" />
        <div>
          <Label light className="mb-5">{t('label')}</Label>
          <h2 id="approach-title" className={`${SERIF} max-w-[14ch] text-balance text-[clamp(42px,5.6vw,108px)] leading-[1.02] rtl:leading-tight`}><GrowText text={t('title')} /></h2>
          <div className="mt-7 md:mt-10">
            <Pill href="/services" variant="ghost-light">{t('cta')} <span aria-hidden="true" className="ms-4 rtl:-scale-x-100">↗</span></Pill>
          </div>
        </div>
      </div>
      <div className={`${FRAME} grid gap-8 lg:grid-cols-[1.5fr_2fr] lg:gap-[7vw] pt-9 md:pt-14`}>
        <p className="max-w-[44ch] text-lg md:text-xl leading-relaxed">{t('body')}</p>
        <ul className="grid sm:grid-cols-2 gap-6 md:gap-10">
          {(['f1', 'f2'] as const).map((f, i) => (
            <li key={f} className="border-t border-foreground/25 pt-4">
              <Rise delay={i * 0.08}>
                <h3 className="flex items-center gap-3 font-medium text-lg">
                  <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-accent" />
                  <bdi>{t(`${f}Title`)}</bdi>
                </h3>
                <p className="mt-2 text-[15px] text-muted-foreground">{t(`${f}Text`)}</p>
              </Rise>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
