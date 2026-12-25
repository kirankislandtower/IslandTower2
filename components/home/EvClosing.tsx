'use client';

import { useRef } from 'react';
import Image from 'next/image';
import { m as motion, useScroll, useTransform } from 'framer-motion';
import { useReducedMotion } from '../lx/kit';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { Label, Pill, Rise, SERIF } from './ui';

// The close: one full-bleed site photograph carrying the last question and
// the two actions. The footer waits behind it, held to the bottom of the
// screen, and the photograph lifts off it as the page reaches its end, as
// if the page were a sheet slid up off the footer. A big faint wordmark
// fills the foot.
export default function EvClosing({ onQuote, home = false }: { onQuote: () => void; home?: boolean }) {
  const t = useTranslations('Home2.closing');
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress: raw } = useScroll({ target: ref, offset: ['start end', 'end end'] });
  // Function pass-through keeps framer-motion computing scroll-linked values itself.
  const p = useTransform(raw, (v) => v);
  const bgY = useTransform(p, [0, 1], [reduce ? '0%' : '-10%', '0%']);
  const arabic = useLocale() === 'ar';
  const company = useTranslations('Footer');
  const gutter = 'px-5 sm:px-8 lg:px-[5vw]';
  const link = 'inline-flex items-center min-h-10 w-fit hover:underline underline-offset-4 decoration-accent focus-ring';
  const groups = [
    { title: 'colMain', items: [['home', '/'], ['about', '/about'], ['projects', '/projects'], ['contact', '/contact']] },
    { title: 'colServices', items: [
      ['svc1', '/services#district-cooling'], ['svc2', '/services#district-cooling'],
      ['svc3', '/services#district-cooling'], ['svc4', '/services#mep'],
    ] },
    { title: 'colMore', items: [['careers', '/careers'], ['insights', '/news'], ['quality', '/about#quality']] },
  ] as const;

  function backToTop() {
    if (!reduce && window.__lenis) window.__lenis.scrollTo(0);
    else window.scrollTo({ top: 0, behavior: reduce ? 'instant' : 'smooth' });
    document.querySelector<HTMLElement>('header button, nav a')?.focus({ preventScroll: true });
  }

  return (
    // The pair shares one box, so the footer only ever waits behind the close
    <div className="relative">
    <section ref={ref} data-section="contact" className="relative z-10 overflow-hidden rounded-b-[24px] md:rounded-b-[40px] bg-foreground text-card shadow-[0_30px_60px_-20px_rgba(26,26,23,0.35)]">
      <motion.div className="absolute inset-[-12%_0_0_0]" style={{ y: bgY }} aria-hidden="true">
        <Image src="/images/closing-plant-room.jpg" alt="" fill sizes="100vw" className="object-cover" />
      </motion.div>
      <div className="absolute inset-0 rtl:-scale-x-100" style={{ background: 'linear-gradient(90deg, rgba(26,26,23,0.84) 0%, rgba(26,26,23,0.48) 55%, rgba(26,26,23,0.20) 100%)' }} aria-hidden="true" />

      <div className="absolute inset-0 bg-[#0b1014]/55" aria-hidden="true" />
      <div className={`relative ${gutter} py-12 md:py-20`}>
        <div className={home ? "text-center mx-auto py-[8svh]" : "w-full md:w-[58%]"}>
          <Rise><Label light>{t('label')}</Label></Rise>
          <Rise delay={0.06}><h2 className={`${SERIF} ${home ? "uppercase mx-auto md:!text-[5vw]" : ""} mt-6 text-[clamp(36px,4.3vw,76px)] leading-[1.06] rtl:leading-[1.35] max-w-[19ch] text-balance`}>{t('title')}</h2></Rise>
          <Rise delay={0.12} className={`mt-8 flex flex-wrap gap-3 [&>*]:min-h-12 [&>*]:px-5 [&>a]:border [&>a]:border-white/40 ${home ? "justify-center" : ""}`}>
            <Pill onClick={onQuote} variant="accent">{t('primary')}</Pill>
            <Pill href="/contact" variant="ghost-light">{t('secondary')}</Pill>
          </Rise>
        </div>
      </div>
    </section>

    {/* The footer, held behind the close and uncovered by it */}
    <footer className="relative lg:motion-safe:sticky lg:bottom-0 z-0 overflow-hidden bg-card text-foreground">
      <div className={`${gutter} pt-14 md:pt-16`}>
        <div className="grid lg:grid-cols-[1fr_1.9fr] gap-10 lg:gap-[6vw]">
          <div>
            <Link href="/" className="inline-block focus-ring" aria-label={t('home')}>
              <Image src="/images/logo/island-tower-logo-dark.png" alt={company('companyName')} width={267} height={39} unoptimized className="w-[176px] md:w-[192px] h-auto" />
            </Link>
            <p className="mt-5 type-summary text-muted-foreground max-w-[44ch]">{t('blurb')}</p>
            <address data-fade="mobile" className="mt-5 not-italic">
              <p className="mb-2 text-[14px] text-muted-foreground">{t('address')}</p>
              <div className="flex flex-col items-start text-[17px] font-medium leading-snug">
                <a href="tel:+97142573677" dir="ltr" className={link}>+971 4 257 3677</a>
                <a href="mailto:info@islandtoweruae.ae" dir="ltr" className={link}>info@islandtoweruae.ae</a>
              </div>
            </address>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-[.85fr_1.25fr_1fr] gap-x-5 gap-y-7 lg:gap-x-8">
            {groups.map(({ title, items }) => (
              <nav data-fade="mobile" key={title} aria-label={t(title)}
                className={title === 'colServices' ? 'col-span-2 order-last sm:order-none sm:col-span-1' : ''}>
                <h3 className="border-t border-foreground/20 pt-4 mb-3 type-label text-muted-foreground">{t(title)}</h3>
                <ul className="text-[15px] xl:text-[16px] font-medium leading-snug">
                  {items.map(([key, href]) => (
                    <li key={key}><Link href={href} className={link}>{t(key)}</Link></li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>
        <div className="mt-9 pt-4 border-t border-foreground/20 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-[13px] text-muted-foreground">
          <small className="text-[13px]">© {new Date().getFullYear()} {company('companyName')}</small>
          <div className="flex items-center gap-6 max-sm:pe-16 max-sm:rtl:pe-0 max-sm:rtl:ps-16">
            <a href="https://www.linkedin.com/company/island-tower-electromech/posts/" target="_blank" rel="noopener noreferrer"
              className={`${link} gap-2`}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" /></svg>
              LinkedIn
            </a>
            <button type="button" onClick={backToTop} className="group focus-ring inline-flex items-center gap-3">
              {arabic ? 'العودة إلى الأعلى' : 'Back to top'}
              <span aria-hidden="true" className="grid place-items-center rounded-full w-11 h-11 border border-foreground/30 transition-colors group-hover:bg-foreground group-hover:text-white">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5"><path d="M12 20V4m-7 7 7-7 7 7" /></svg>
              </span>
            </button>
          </div>
        </div>
      </div>
      <div className={`${gutter} pt-8 md:pt-10 pb-20 sm:pb-8`} aria-hidden="true">
        <Image src="/images/logo/wordmark-island-tower.png" alt="" width={766} height={100} sizes="100vw" className="w-full h-auto opacity-[0.065] select-none pointer-events-none" />
      </div>
    </footer>
    </div>
  );
}
