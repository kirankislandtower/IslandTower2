'use client';

import Opening from './Opening';
import { useCallback, useEffect, useRef, useState } from 'react';
import { type MotionValue, m as motion, useScroll, useTransform } from 'framer-motion';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import DecoCity from './DecoCity';
import CursorTrail from './CursorTrail';
import { DECO, FRAME, HERO_CLIP, useReducedMotion } from './kit';

// Stagger the fall along the line. Keep joined Arabic lettering intact.
function Glyph({ text, index, progress }: { text: string; index: number; progress: MotionValue<number> }) {
  const start = 0.08 + (index * 7 % 13) * 0.023;
  const range = [start, start + 0.22, start + 0.59];
  const y = useTransform(progress, range, ['0vh', `${(index % 3 - 1) * 3}vh`, '100vh']);
  const rotate = useTransform(progress, range, [0, Math.sin(index * 4) * 9, Math.cos(index * 5) * 32]);
  return <motion.span className="inline-block" style={{ y, rotate }}>{text}</motion.span>;
}

const PHONE = '(max-width: 767px) and (max-aspect-ratio: 3/4)';
const PORTRAIT = '/images/scenes/daylight-phone-light.webp';
const WIDE = '/images/scenes/daylight.webp';

export default function EraHero() {
  const [opening, setOpening] = useState(true);
  const dismiss = useCallback(() => setOpening(false), []);
  // The 3D city and the film wait for the intro (so it plays smoothly) and,
  // where there is none (phones), for the page to finish loading and the
  // browser to be idle: the poster photograph covers until then
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    let idle = 0;
    const go = () => {
      idle = typeof window.requestIdleCallback === 'function'
        ? window.requestIdleCallback(() => setSettled(true), { timeout: 2500 })
        : window.setTimeout(() => setSettled(true), 1200);
    };
    if (document.readyState === 'complete') go();
    else window.addEventListener('load', go, { once: true });
    return () => {
      window.removeEventListener('load', go);
      if (typeof window.cancelIdleCallback === 'function') window.cancelIdleCallback(idle);
      clearTimeout(idle);
    };
  }, []);
  const showMedia = !opening && settled;
  // the intro marker (see opening.module.css) goes when Home does
  useEffect(() => () => { delete document.documentElement.dataset.intro; }, []);
  return (
    <>
      <link rel="preload" as="image" href={PORTRAIT} media={PHONE} fetchPriority="high" />
      <link rel="preload" as="image" href={WIDE} media={`not all and ${PHONE}`} fetchPriority="high" />
      {opening && <Opening onDismiss={dismiss} />}
      <HeroScene showMedia={showMedia} film={showMedia} />
    </>
  );
}

// film: the video is only requested once the intro has finished; the
// poster photograph is there from the first paint, and stays if it fails
function HeroScene({ showMedia, film }: { showMedia: boolean; film: boolean }) {
  const t = useTranslations('Era.hero');
  const reduce = useReducedMotion();
  const track = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: track, offset: ['start start', 'end end'] });
  // Once the sticky scene releases, the cream edge travels at page speed.
  // Offset the film and skyline separately inside the clipped viewport.
  const { scrollYProgress: exit } = useScroll({ target: track, offset: ['end end', 'end start'] });
  // The background drifts a little slower than the headline as the next
  // section rises; gentler on phones, off under reduced motion (below)
  const depth = useRef(1);
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const set = () => { depth.current = mq.matches ? 0.5 : 1; };
    set();
    mq.addEventListener('change', set);
    return () => mq.removeEventListener('change', set);
  }, []);
  const filmY = useTransform(exit, (v) => `${v * 35 * depth.current}%`);
  const cityY = useTransform(exit, (v) => `${v * 18 * depth.current}%`);
  const veil = useTransform(scrollYProgress, [0, 0.65, 1], [0.34, 0.52, 0.4]);
  const arabic = useLocale() === 'ar';
  const video = useRef<HTMLVideoElement>(null);
  const letters = (line: string, base: number) => reduce ? line :
    (arabic ? [line] : Array.from(line)).map((char, i) =>
      char === ' ' ? ' ' : <Glyph key={i} text={char} index={base + i} progress={scrollYProgress} />);
  useEffect(() => {
    const player = video.current;
    if (!player || reduce) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) player.play().catch(() => {});
      else player.pause();
    });
    observer.observe(player);
    return () => { observer.disconnect(); player.pause(); };
  }, [reduce, film]);
  const rule = useTransform(scrollYProgress, [0, 0.75], [0.38, 1]);

  function nextSection() {
    const next = track.current?.nextElementSibling;
    if (!(next instanceof HTMLElement)) return;
    if (!reduce && window.__lenis) window.__lenis.scrollTo(next, { offset: 0 });
    else next.scrollIntoView({ behavior: reduce ? 'instant' : 'smooth' });
  }

  const title = (
    <>
      <span className="city-row flex items-start justify-between gap-6">
        <span className="block">{letters(t('l1'), 0)}</span>
        <span className="hidden md:block whitespace-normal mt-[1.4vw] max-w-[28ch] text-balance font-medium text-[13px] lg:text-[15px] tracking-[0.05em] uppercase leading-[1.4]">{t('sub')}</span>
      </span>
      <span className="city-row flex items-center gap-[3vw]">
        <span className="block">{letters(t('l2'), 9)}</span>
        <motion.span className="block flex-1 h-px bg-white/45 origin-left rtl:origin-right" style={{ scaleX: reduce ? 1 : rule }} aria-hidden="true" />
      </span>
      <span className="city-row block text-end">{letters(t('l3'), 18)}</span>
    </>
  );

  return (
    <section ref={track} data-section="home" className={`relative min-h-[520px] bg-white ${reduce ? '' : 'h-[185svh]'}`}>
      <div className={`${reduce ? 'relative' : 'sticky top-0'} h-[100svh] min-h-[520px] isolate overflow-hidden bg-muted-foreground text-[#ffffff] ${HERO_CLIP}`}>
        <style>{`
          @media (prefers-reduced-motion: no-preference) {
            @keyframes city-arrive {
              from { clip-path: inset(0 0 100%); translate: 0 .18em; }
              to { clip-path: inset(-10%); translate: 0; }
            }
            .city-title .city-row { animation: city-arrive .72s cubic-bezier(.22,1,.36,1) backwards; }
            .city-title .city-row:nth-child(2) { animation-delay: .09s; }
            .city-title .city-row:nth-child(3) { animation-delay: .18s; }
          }
        `}</style>
        <motion.div className="absolute inset-0 pointer-events-none" style={{ y: reduce ? 0 : filmY }}>
          <picture>
            <source media={PHONE} srcSet={PORTRAIT} />
            <img src={WIDE} alt="" fetchPriority="high" width={1920} height={1080}
              className="absolute inset-0 w-full h-full object-cover object-[64%_center]" />
          </picture>
          {film && !reduce && (
            <video ref={video} aria-hidden="true" muted loop playsInline preload="none"
              className="absolute inset-0 w-full h-full object-cover object-[64%_center]">
              <source src="/videos/daylight-portrait.mp4" media={PHONE} type="video/mp4" />
              <source src="/videos/daylight-720.mp4" media="(max-width: 767px)" type="video/mp4" />
              <source src="/videos/daylight-1080.mp4" type="video/mp4" />
            </video>
          )}
        </motion.div>
        <motion.div className="absolute inset-0 grayscale brightness-150 mix-blend-screen" style={{ y: reduce ? 0 : cityY }}>
          {showMedia && <DecoCity progress={scrollYProgress} reduce={reduce} label={t('canvas')} />}
        </motion.div>
        <motion.div className="absolute inset-0 bg-foreground" style={{ opacity: reduce ? 0.45 : veil }} aria-hidden="true" />

        <div aria-hidden="true" className="absolute inset-0 pointer-events-none bg-[linear-gradient(180deg,rgba(26,26,23,.12),rgba(26,26,23,.32)_27%,rgba(26,26,23,.28)_68%,rgba(26,26,23,.6))]" />
        <div className={`relative h-full ${FRAME} pt-20 pb-32 md:pb-24 flex flex-col justify-center`}>
          <h1
            className={`${DECO} text-[min(17.6vw,15svh)] md:text-[min(11.6vw,20svh)] rtl:leading-[1.15] rtl:text-[min(16vw,13svh)] md:rtl:text-[min(11vw,16svh)] [text-shadow:0_2px_24px_rgba(26,26,23,.55)]`}
            aria-label={`${t('l1')} ${t('l2')} ${t('l3')}`}
          >
            <span className="city-title whitespace-nowrap" aria-hidden="true">{title}</span>
          </h1>
          <p className="md:sr-only mt-6 text-[12px] text-balance tracking-[0.06em] uppercase leading-[1.5] max-w-[30ch]">{t('sub')}</p>
        </div>

        {/* a fine copper line follows the pointer over the banner */}
        <CursorTrail />

        {/* scroll down, bottom start */}
        <motion.button
          type="button"
          onClick={nextSection}
          className="absolute start-5 md:start-[5.5vw] md:rtl:start-[max(104px,7.5vw)] bottom-24 md:bottom-[max(2.5rem,calc(min(5vw,10svh)_+_1rem))] w-12 h-12 rounded-full border border-white/50 hover:bg-white hover:text-foreground flex items-center justify-center cursor-pointer focus-ring active:scale-95 transition-transform"
          aria-label={t('scroll')}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true" className="animate-[era-bob_2.4s_ease-in-out_infinite]"><path d="M6 9l6 6 6-6" /></svg>
        </motion.button>

        {/* the projects pill, bottom end */}
        <Link
          href="/projects"
          prefetch={false}
          className="group absolute end-5 md:end-[max(104px,7.5vw)] md:rtl:end-[5.5vw] bottom-24 md:bottom-[max(2.5rem,calc(min(5vw,10svh)_+_1rem))] flex items-center h-12 md:h-14 rounded-full pe-5 md:pe-7 bg-white text-foreground hover:bg-white/90 transition-colors duration-300 active:scale-[0.98] ps-1.5 md:ps-2 focus-ring"
        >
          <span className="w-9 h-9 md:w-10 md:h-10 shrink-0 rounded-full bg-foreground text-white group-hover:bg-accent transition-colors flex items-center justify-center" aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="rtl:-scale-x-100 transition-transform duration-300 group-hover:translate-x-0.5"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </span>
          <span className="ms-3 md:ms-4 text-[11px] md:text-[12px] font-semibold tracking-[0.1em] uppercase">{t('cta')}</span>
        </Link>
      </div>
    </section>
  );
}
