'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, m as motion, useReducedMotion } from 'framer-motion';
import { useTranslations } from 'next-intl';

// "You are here": names the section in the middle of the screen, in plain
// words, so a visitor always knows which part of the page they are on.
// Sections opt in with a data-section key; the hero swaps its own key from
// "home" to "whatwedo" as its reveal plays.

const ORDER = ['home', 'who', 'services', 'clients', 'approach', 'deliver', 'safety', 'projects', 'insights', 'contact'];

export default function SectionIndicator() {
  const t = useTranslations('Sections');
  const reduceMotion = useReducedMotion();
  const [current, setCurrent] = useState('home');
  // Only shown while the page is moving; fades out shortly after it stops
  const [moving, setMoving] = useState(false);

  useEffect(() => {
    // Which tagged sections cross the middle line of the screen, watched by
    // the browser (no layout reads while scrolling). The last one in page
    // order wins, so a section laid over another takes over at once.
    const all = Array.from(document.querySelectorAll<HTMLElement>('[data-section]'));
    const crossing = new Set<HTMLElement>();
    const read = () => {
      let key = 'home';
      for (const el of all) if (crossing.has(el)) key = el.dataset.section || key;
      setCurrent((prev) => (prev === key ? prev : key));
    };
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) crossing.add(e.target as HTMLElement);
          else crossing.delete(e.target as HTMLElement);
        }
        read();
      },
      { rootMargin: '-50% 0px -50% 0px' },
    );
    all.forEach((el) => io.observe(el));

    // Shown only while the page moves; state changes only when that flips
    let moving = false;
    let idle = 0;
    const onScroll = () => {
      if (!moving) { moving = true; setMoving(true); }
      window.clearTimeout(idle);
      idle = window.setTimeout(() => { moving = false; setMoving(false); }, 1100);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    // The hero changes its key without scrolling the page; re-read the keys
    // (attributes only, no layout) now and then for that
    const id = window.setInterval(read, 500);
    return () => {
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.clearInterval(id);
      window.clearTimeout(idle);
    };
  }, []);

  const step = ORDER.indexOf(current) + 1;

  return (
    // Hidden when the page is still, and in the footer where it would sit on the big name
    <div
      className={`hidden md:block fixed bottom-5 left-[22px] md:bottom-7 md:left-8 z-40 pointer-events-none mix-blend-difference text-white transition-opacity duration-500 ${!moving || current === 'contact' || current === 'home' ? 'opacity-0' : 'opacity-100'}`}
      aria-live="polite"
      aria-hidden={!moving || current === 'contact' || current === 'home' || undefined}
    >
      <div className="flex items-center gap-3">
        <span className="relative flex w-2 h-2" aria-hidden="true">
          <span className="absolute inset-0 rounded-full bg-white motion-safe:animate-ping opacity-60" />
          <span className="relative w-2 h-2 rounded-full bg-white" />
        </span>
        <span className="text-[13px] md:text-[14px] leading-none text-white/70 tabular-nums">
          {step} / {ORDER.length}
        </span>
        <span className="relative h-[18px] md:h-[20px] overflow-hidden">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={current}
              initial={reduceMotion ? { opacity: 0 } : { y: '100%', opacity: 0 }}
              animate={{ y: '0%', opacity: 1 }}
              exit={reduceMotion ? { opacity: 0 } : { y: '-100%', opacity: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="block whitespace-nowrap text-[14px] md:text-[16px] leading-[18px] md:leading-[20px] font-medium"
            >
              {t(current)}
            </motion.span>
          </AnimatePresence>
        </span>
      </div>
    </div>
  );
}
