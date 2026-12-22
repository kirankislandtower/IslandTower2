'use client';

import HomeHeading from '@/components/era/HomeHeading';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { useInView } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { SERIF, Label, Pill, Rise, Drift } from './ui';
import { FRAME, useReducedMotion } from '../era/kit';

export default function EvSafety() {
  const t = useTranslations('Home2.safety');

  return (
    <section data-section="safety" data-reveal="off" aria-labelledby="safety-title"
      className={`relative z-10 rounded-t-[24px] md:rounded-t-[40px] shadow-[0_-24px_56px_-36px_rgba(58,49,35,.24)] bg-muted text-foreground ${FRAME} py-16 lg:py-24`}>
      <div className="grid lg:grid-cols-[1fr_1.08fr] items-center gap-10 lg:gap-[6vw]">
        <div>
          <Rise><Label>{t('label')}</Label></Rise>
          <h2 id="safety-title" className={`${SERIF} mt-6 text-[clamp(39px,4.65vw,82px)] leading-[1.04] rtl:leading-[1.3] text-balance max-w-[16ch]`}><HomeHeading text={t('title')} /></h2>
          <Rise delay={0.1}>
            <div className="mt-6 space-y-4 max-w-[49ch] text-[16px] lg:text-[17px] leading-[1.6] text-muted-foreground">
              <p>{t('p1')}</p>
              <p>{t('p2')}</p>
            </div>
            <div className="mt-7 [&>a]:min-h-11 [&>a]:px-5"><Pill href="/about">{t('cta')}</Pill></div>
          </Rise>
        </div>
        <Rise className="relative aspect-[5/4] overflow-clip rounded-tr-[32%] rtl:rounded-tr-none rtl:rounded-tl-[32%] bg-muted">
          <Drift amount={3}>
            <Image src="/images/home/site-walk-crew.jpg" alt={t('tag')} fill sizes="(min-width: 1024px) 44vw, 90vw" className="object-cover" />
          </Drift>
          <span className="absolute bottom-4 start-4 px-3 py-2 rounded-full bg-background/95 text-xs font-medium">{t('tag')}</span>
        </Rise>
      </div>

      <ul className="mt-12 lg:mt-16 border-t border-foreground/20 pt-9 grid grid-cols-2 lg:grid-cols-4 gap-y-9">
        {(['1', '2', '3', '4'] as const).map((n, i) => (
          <li key={n} className="pe-3 even:border-s even:ps-5 lg:[&:not(:first-child)]:border-s lg:[&:not(:first-child)]:ps-[3vw] border-foreground/20">
            <Rise delay={i * 0.06}>
              <CountUp value={t(`st${n}v`)} className={`${SERIF} block text-[clamp(38px,5.35vw,92px)] leading-none rtl:text-right`} />
              <span className="mt-2 block text-[14px] md:text-[16px] leading-snug text-muted-foreground max-w-[21ch]">{t(`st${n}l`)}</span>
            </Rise>
          </li>
        ))}
      </ul>
    </section>
  );
}

// Counts the number up once as it comes into view, keeping its format
function CountUp({ value, className }: { value: string; className: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -60px 0px' });
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(value);
  const target = Number(value.replace(/[^\d]/g, ''));

  useEffect(() => {
    if (!inView || reduce || !target) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const k = Math.min(1, (now - start) / 1400);
      const eased = 1 - Math.pow(1 - k, 3);
      const n = Math.round(target * eased);
      setShown(value.replace(/[\d,]+/, n.toLocaleString('en-US')));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, reduce, target, value]);

  return <span ref={ref} className={`${className} tabular-nums`} dir="ltr">{shown}</span>;
}
