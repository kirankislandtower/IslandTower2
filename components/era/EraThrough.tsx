'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { m as motion, useScroll, useTransform } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { DECO, FRAME, useReducedMotion } from './kit';
import { WORDMARK } from './wordmark';

// The wordmark is cut out of a cream sheet with site footage running behind
// it. Scrolling flies the camera through the first "I" until the film fills
// the screen, then one line of copy rises over it.

export default function EraThrough() {
  const t = useTranslations('Era.through');
  const reduce = useReducedMotion();
  const track = useRef<HTMLElement>(null);
  const film = useRef<HTMLVideoElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });

  useLayoutEffect(() => {
    if (reduce) return;
    const fit = () => setBox({ w: window.innerWidth, h: window.innerHeight });
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [reduce]);

  // The two words of the logo stacked and centred, sized to the screen; the
  // camera aims at the middle of the first "I" stem
  const { island, tower, y0, y1, stem } = WORDMARK;
  const wI = island.x1 - island.x0, wT = tower.x1 - tower.x0, hW = y1 - y0;
  const k = Math.min((box.w * 0.84) / Math.max(wI, wT), (box.h * 0.3) / hW);
  const hh = hW * k, gap = hh * 0.24;
  const X1 = (box.w - wI * k) / 2, Y1 = box.h / 2 - hh - gap / 2;
  const X2 = (box.w - wT * k) / 2, Y2 = box.h / 2 + gap / 2;
  const ox = X1 + ((stem.x0 + stem.x1) / 2 - island.x0) * k, oy = Y1 + hh / 2;
  // deep enough that the stem alone covers the screen, with room to spare
  const zoom = useRef(8);
  zoom.current = Math.max(8, (2.4 * Math.max(box.w, box.h)) / ((stem.x1 - stem.x0) * k || 1));

  useEffect(() => {
    const v = film.current;
    if (!v) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { v.preload = 'auto'; v.play().catch(() => {}); } else v.pause();
    }, { rootMargin: '200px' });
    io.observe(v);
    return () => { io.disconnect(); v.pause(); };
  }, []);

  const { scrollYProgress: p } = useScroll({ target: track, offset: ['start start', 'end end'] });
  // An even fly-through: the scale grows exponentially with scroll
  const scale = useTransform(p, (v) => Math.pow(zoom.current, Math.min(1, Math.max(0, (v - 0.05) / 0.4)) ** 1.15));
  const sheet = useTransform(p, [0.43, 0.49], [1, 0]);
  const filmScale = useTransform(p, [0, 0.62], [1.35, 1]);
  const veil = useTransform(p, [0.5, 0.72], [0, 0.45]);
  const copyY = useTransform(p, [0.6, 0.8], [60, 0]);
  const copyO = useTransform(p, [0.6, 0.78], [0, 1]);
  const hint = useTransform(p, [0, 0.06], [1, 0]);

  const copy = (
    <div className={`relative h-full ${FRAME} flex flex-col justify-end pb-[12svh] text-white`}>
      <p className="text-[12px] md:text-[13px] font-medium tracking-[0.12em] uppercase text-white/80">{t('kicker')}</p>
      <h2 className={`${DECO} mt-5 max-w-[16ch] text-[11vw] md:text-[6.4vw] leading-[0.98] text-balance [text-shadow:0_2px_24px_rgba(26,26,23,.45)]`}>{t('title')}</h2>
    </div>
  );

  const video = (
    <video ref={film} aria-hidden="true" muted loop playsInline preload="none" poster="/images/services-poster.webp"
      className="absolute inset-0 w-full h-full object-cover">
      <source src="/videos/services-720.mp4" media="(max-width: 767px)" type="video/mp4" />
      <source src="/videos/services-1080.mp4" type="video/mp4" />
    </video>
  );

  if (reduce) {
    return (
      <section className="relative h-[100svh] min-h-[520px] overflow-hidden bg-foreground">
        {video}
        <div aria-hidden="true" className="absolute inset-0 bg-foreground/45" />
        {copy}
      </section>
    );
  }

  return (
    <section ref={track} className="relative h-[300svh] bg-background">
      <div className="sticky top-0 h-[100svh] overflow-hidden bg-foreground">
        <motion.div className="absolute inset-0" style={{ scale: filmScale }}>{video}</motion.div>
        <motion.div aria-hidden="true" className="absolute inset-0 bg-foreground" style={{ opacity: veil }} />
        <motion.div style={{ y: copyY, opacity: copyO }} className="absolute inset-0">{copy}</motion.div>

        {/* the cream sheet with the wordmark cut through it */}
        {box.w > 0 && (
          <motion.div aria-hidden="true" className="absolute inset-0 pointer-events-none"
            style={{ scale, opacity: sheet, transformOrigin: `${ox}px ${oy}px` }}>
            <svg width={box.w} height={box.h} className="block w-full h-full">
              <defs>
                <path id="through-letters" transform={WORDMARK.transform} d={WORDMARK.d} />
                <mask id="through-mask" maskUnits="userSpaceOnUse" x="0" y="0" width={box.w} height={box.h}>
                  <rect width={box.w} height={box.h} fill="#fff" />
                  <svg x={X1} y={Y1} width={wI * k} height={hh} viewBox={`${island.x0} ${y0} ${wI} ${hW}`}>
                    <use href="#through-letters" fill="#000" />
                  </svg>
                  <svg x={X2} y={Y2} width={wT * k} height={hh} viewBox={`${tower.x0} ${y0} ${wT} ${hW}`}>
                    <use href="#through-letters" fill="#000" />
                  </svg>
                </mask>
              </defs>
              <rect width={box.w} height={box.h} fill="var(--color-background)" mask="url(#through-mask)" />
            </svg>
          </motion.div>
        )}
        <motion.p aria-hidden="true" style={{ opacity: hint }}
          className="absolute inset-x-0 bottom-8 text-center text-[11px] font-medium tracking-[0.14em] uppercase text-foreground/60">
          {t('hint')}
        </motion.p>
      </div>
    </section>
  );
}
