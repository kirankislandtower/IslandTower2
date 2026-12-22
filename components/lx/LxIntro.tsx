'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, m as motion, useScroll, useTransform } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { Btn, DISPLAY, EASE, FRAME, MaskLines, Rise, useReducedMotion } from './kit';

// Who we are: the claim set large on the start side, the sentence and two
// actions on the end side; then the reel, a muted loop of our crews on site
// in a card that opens out to the full width as it is scrolled into view.
// Pressing it plays the film full screen.
export default function LxIntro() {
  const t = useTranslations('Home3.intro');
  const reduce = useReducedMotion();
  const [reel, setReel] = useState(false);
  const card = useRef<HTMLDivElement>(null);
  const loop = useRef<HTMLVideoElement>(null);
  const { scrollYProgress } = useScroll({ target: card, offset: ['start end', 'start 0.12'] });
  const scale = useTransform(scrollYProgress, [0, 1], [reduce ? 1 : 0.62, 1]);
  const radius = useTransform(scrollYProgress, [0, 1], [48, 20]);

  // the loop plays only while it is on screen
  useEffect(() => {
    const v = loop.current;
    if (!v) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); });
    io.observe(v);
    return () => io.disconnect();
  }, []);

  const title = t('title');
  const words = title.split(' ');
  const half = Math.ceil(words.length / 2);
  const lines = [words.slice(0, half).join(' '), words.slice(half).join(' ')];

  return (
    <section data-section="who" className="relative bg-[#eceef0] text-[#0e0f11] pt-32 md:pt-48 pb-16 md:pb-24">
      <div className={`${FRAME} grid lg:grid-cols-12 gap-x-8 gap-y-8 items-end`}>
        <h2 className={`${DISPLAY} lg:col-span-7 text-[11vw] sm:text-[8vw] lg:text-[4.9vw]`}>
          <MaskLines lines={lines} />
        </h2>
        <div className="lg:col-span-4 lg:col-start-9">
          <Rise><p className="text-[17px] md:text-[18px] leading-[1.55] max-w-[42ch]">{t('text')}</p></Rise>
          <Rise delay={0.08} className="mt-7 flex flex-wrap gap-3">
            <Btn href="/about" tone="ink">{t('approach')}</Btn>
            <Btn onClick={() => setReel(true)} tone="line">{t('reel')}</Btn>
          </Rise>
        </div>
      </div>

      <div className={`${FRAME} mt-16 md:mt-24`}>
        <motion.div ref={card} style={{ scale, borderRadius: radius }} className="relative aspect-[4/5] sm:aspect-[16/10] lg:aspect-[16/8] overflow-hidden bg-[#0e0f11] origin-top will-change-transform">
          <button
            type="button"
            onClick={() => setReel(true)}
            data-cursor={t('reel')}
            aria-label={t('reel')}
            className="group absolute inset-0 w-full h-full cursor-pointer focus-ring"
          >
            <video
              ref={loop}
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-[1.4s] ease-out group-hover:scale-[1.03]"
              muted
              loop
              playsInline
              preload="metadata"
              poster="/images/hero-poster.jpg"
              aria-hidden="true"
            >
              <source src="/videos/hero-720.mp4" type="video/mp4" media="(max-width: 767px)" />
              <source src="/videos/hero-1080.mp4" type="video/mp4" />
            </video>
            <span className="absolute inset-0 bg-black/15" aria-hidden="true" />
            <span className="absolute start-5 bottom-5 md:start-8 md:bottom-8 inline-flex items-center gap-3 text-start text-white text-[16px] md:text-[18px] font-medium pe-5">
              <span className="w-12 h-12 rounded-full bg-white text-[#0e0f11] flex items-center justify-center transition-transform duration-500 group-hover:scale-110" aria-hidden="true">
                <svg width="14" height="16" viewBox="0 0 14 16" fill="currentColor"><path d="M0 0l14 8-14 8z" /></svg>
              </span>
              {t('reelCaption')}
            </span>
          </button>
        </motion.div>
      </div>

      <AnimatePresence>{reel && <ReelModal onClose={() => setReel(false)} closeLabel={t('closeReel')} />}</AnimatePresence>
    </section>
  );
}

function ReelModal({ onClose, closeLabel }: { onClose: () => void; closeLabel: string }) {
  const btn = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    window.__lenis?.stop();
    btn.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => { window.__lenis?.start(); window.removeEventListener('keydown', onKey); };
  }, [onClose]);
  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={closeLabel}
      className="fixed inset-0 z-[80] bg-black flex items-center justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5, ease: EASE }}
    >
      <video className="w-full h-full object-contain" autoPlay controls playsInline poster="/images/hero-poster.jpg">
        <source src="/videos/hero-1080.mp4" type="video/mp4" />
      </video>
      <button ref={btn} type="button" onClick={onClose} className="absolute top-5 end-5 md:top-8 md:end-8 h-11 px-5 rounded-full bg-white text-[#0e0f11] text-[15px] font-medium cursor-pointer focus-ring">
        {closeLabel}
      </button>
    </motion.div>
  );
}
