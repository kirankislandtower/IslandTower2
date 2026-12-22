'use client';

import { useEffect, useState } from 'react';
import { m as motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import PipeField from './PipeField';
import { Btn, DISPLAY, EASE, FRAME, MaskLines, useReducedMotion } from './kit';

// First screen: the live cloud of network parts fills the screen; the
// headline sits large across the foot on the start side, the plain sentence
// and the one action on the end side, a scroll cue between them.
export default function LxHero() {
  const t = useTranslations('Home3.hero');
  const reduce = !!useReducedMotion();
  const [dense, setDense] = useState(true);
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const on = () => setDense(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

  // Two lines: split at the word nearest the middle
  const title = t('title');
  const words = title.split(' ');
  let cut = 1, n = 0;
  for (let i = 0; i < words.length; i++) { n += words[i].length + 1; if (n >= title.length / 2) { cut = i + 1; break; } }
  const lines = [words.slice(0, cut).join(' '), words.slice(cut).join(' ')];

  const fade = (delay: number) =>
    reduce ? {} : { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { duration: 1.1, delay, ease: EASE } };

  return (
    <section data-section="home" className="relative h-[100svh] min-h-[640px] w-full overflow-hidden bg-[#eceef0] text-[#0e0f11]">
      <PipeField reduce={reduce} dense={dense} label={t('canvas')} />

      <div className={`relative z-10 h-full ${FRAME} pb-6 md:pb-8 flex flex-col justify-end pointer-events-none`}>
        <div className="grid lg:grid-cols-12 gap-x-8 gap-y-6 items-end">
          <h1 className={`${DISPLAY} pointer-events-auto lg:col-span-8 text-[13.4vw] sm:text-[11vw] lg:text-[7.6vw] xl:text-[7.2vw]`} aria-label={title}>
            <span aria-hidden="true">
              <MaskLines lines={lines} onLoad delay={0.05} />
            </span>
          </h1>
          <motion.div key={reduce ? 'still' : 'move'} {...fade(0.45)} className="lg:col-span-4 lg:pb-[0.9vw] pointer-events-auto">
            <p className="text-[17px] md:text-[18px] leading-[1.5] max-w-[40ch]">{t('body')}</p>
            <div className="mt-6 flex items-center gap-5">
              <Btn href="/projects" tone="ink">{t('primary')}</Btn>
              <span className="hidden md:inline text-[15px] text-[#0e0f11]/70">{t('hint')}</span>
            </div>
          </motion.div>
        </div>
      </div>

    </section>
  );
}
