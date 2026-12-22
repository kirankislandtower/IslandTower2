'use client';

import { useRef } from 'react';
import { m as motion, useScroll, useTransform } from 'framer-motion';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { DISPLAY, FRAME, Rise, useReducedMotion } from './kit';

// The close. Three lines set as large as the page allows slide in from
// alternate sides with the scroll (the route the water takes); then the
// question and one very large action; then a band that keeps moving and
// leads on to the next page; then the footer with the name across its foot.
export default function LxClosing({ onQuote }: { onQuote: () => void }) {
  const t = useTranslations('Home3.closing');
  const nav = useTranslations('Home3.nav');
  const reduce = useReducedMotion();
  const dir = useLocale() === 'ar' ? -1 : 1;
  const stage = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: stage, offset: ['start end', 'end 0.85'] });
  // each line travels in from its side, measured in screen widths
  const k = reduce ? 0 : dir;
  const s1 = useTransform(scrollYProgress, (v) => `${-16 * k * (1 - v)}vw`);
  const s2 = useTransform(scrollYProgress, (v) => `${16 * k * (1 - v)}vw`);
  const s3 = useTransform(scrollYProgress, (v) => `${-12 * k * (1 - v)}vw`);

  const LINK = 'hover:text-accent transition-colors focus-ring';

  return (
    <>
      <section data-section="contact" className="bg-[#eceef0] text-[#0e0f11] pt-32 md:pt-48 overflow-hidden">
        <div ref={stage} className={FRAME} aria-label={`${t('l1')} ${t('l2')} ${t('l3')}`} role="group">
          <motion.p style={{ x: s1 }} className={`${DISPLAY} text-[12.4vw] lg:text-[10.4vw] whitespace-nowrap`} aria-hidden="true">{t('l1')}</motion.p>
          <motion.p style={{ x: s2 }} className={`${DISPLAY} text-[12.4vw] lg:text-[10.4vw] whitespace-nowrap text-end`} aria-hidden="true">{t('l2')}</motion.p>
          <motion.p style={{ x: s3 }} className={`${DISPLAY} text-[7.6vw] lg:text-[6vw] whitespace-nowrap text-[#0e0f11]/45`} aria-hidden="true">{t('l3')}</motion.p>
        </div>

        <div className={`${FRAME} mt-24 md:mt-40 grid lg:grid-cols-12 gap-x-8 gap-y-8 items-end`}>
          <Rise className="lg:col-span-5">
            <h2 className="text-[30px] md:text-[clamp(30px,2.6vw,44px)] leading-[1.1] font-medium tracking-[-0.03em] max-w-[18ch]">{t('ask')}</h2>
          </Rise>
          <Rise delay={0.08} className="lg:col-span-7">
            <button
              type="button"
              onClick={onQuote}
              className="group w-full flex items-center justify-between gap-6 rounded-[28px] md:rounded-[40px] bg-accent text-white px-6 md:px-10 py-8 md:py-12 cursor-pointer hover:bg-[#0e0f11] active:scale-[0.99] transition-[background-color,transform] duration-500 focus-ring"
            >
              <span className={`${DISPLAY} text-[9vw] sm:text-[7vw] lg:text-[4.6vw] text-start`}>{t('cta')}</span>
              <span className="shrink-0 w-14 h-14 md:w-20 md:h-20 rounded-full bg-white text-[#0e0f11] flex items-center justify-center transition-transform duration-500 group-hover:rotate-[-45deg] rtl:group-hover:rotate-[45deg]" aria-hidden="true">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="rtl:-scale-x-100"><path d="M5 12h14M13 5l7 7-7 7" /></svg>
              </span>
            </button>
          </Rise>
        </div>

        {/* the band that leads on to the next page */}
        <Link href="/projects" className="group mt-32 md:mt-48 block bg-[#0e0f11] text-white focus-ring" aria-label={`${t('next')}: ${t('nextName')}`}>
          <div className="overflow-hidden py-5 md:py-6" dir="ltr" aria-hidden="true">
            <div className="flex w-max animate-[lx-band_28s_linear_infinite] group-hover:[animation-play-state:paused]">
              {[0, 1].map((k) => (
                <span key={k} className="flex shrink-0">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <span key={i} className="flex items-center gap-6 pe-6 text-[15px] md:text-[17px] font-medium whitespace-nowrap">
                      {t('band')}
                      <span className="w-1.5 h-1.5 rounded-full bg-accent" />
                    </span>
                  ))}
                </span>
              ))}
            </div>
          </div>
          <div className={`${FRAME} pb-10 md:pb-14 pt-6 md:pt-10 flex items-end justify-between gap-6`}>
            <span>
              <span className={`${DISPLAY} block text-[17vw] lg:text-[11vw] transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:translate-x-4 rtl:group-hover:-translate-x-4`}>{t('nextName')}</span>
              <span className="block mt-4 text-[16px] md:text-[18px] text-white/70">{t('next')}</span>
            </span>
            <span className="shrink-0 mb-[2vw] w-14 h-14 md:w-24 md:h-24 rounded-full bg-accent flex items-center justify-center transition-transform duration-500 group-hover:scale-110" aria-hidden="true">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="rtl:-scale-x-100"><path d="M5 12h14M13 5l7 7-7 7" /></svg>
            </span>
          </div>
        </Link>
      </section>

      <footer className="bg-[#0e0f11] text-white">
        <div className={`${FRAME} pt-8 md:pt-12 grid sm:grid-cols-2 lg:grid-cols-12 gap-x-8 gap-y-10 text-[16px]`}>
          <div className="lg:col-span-4">
            <p className="text-white/60">{t('since')}</p>
            <p className="mt-3">{t('address')}</p>
          </div>
          <div className="lg:col-span-3">
            <p className="text-white/60">{t('general')}</p>
            <p className="mt-3"><a href="mailto:info@islandtoweruae.ae" className={LINK}>info@islandtoweruae.ae</a></p>
            <p className="mt-1" dir="ltr"><a href="tel:+97142573677" className={LINK}>+971 4 257 3677</a></p>
          </div>
          <div className="lg:col-span-3">
            <p className="text-white/60">{t('tenders')}</p>
            <p className="mt-3"><Link href="/contact" className={LINK}>{nav('contact')}</Link></p>
            <p className="mt-1"><a href="https://www.linkedin.com/company/island-tower-electromech/posts/" target="_blank" rel="noopener noreferrer" className={LINK}>LinkedIn</a></p>
          </div>
          <nav className="lg:col-span-2 flex flex-col gap-1" aria-label={nav('menu')}>
            <Link href="/services" className={LINK}>{nav('services')}</Link>
            <Link href="/about" className={LINK}>{nav('about')}</Link>
            <Link href="/news" className={LINK}>{nav('insights')}</Link>
            <Link href="/careers" className={LINK}>{nav('careers')}</Link>
          </nav>
        </div>
        <div className={`${FRAME} pt-16 md:pt-24 pb-5`}>
          <p className={`${DISPLAY} text-[17.6vw] leading-[0.8] whitespace-nowrap select-none`} dir="ltr" aria-hidden="true">Island Tower</p>
          <p className="mt-5 text-[14px] text-white/60">© {new Date().getFullYear()} {t('rights')}</p>
        </div>
      </footer>
    </>
  );
}
