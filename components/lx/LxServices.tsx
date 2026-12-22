'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { m as motion, useInView, useMotionValue, useSpring } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { DISPLAY, FRAME, MaskLines, Rise, useReducedMotion } from './kit';

// The dark field: what we do as five large lines, each a link. Pointing at
// a line brings up a photograph of that work beside the pointer, tilting
// slightly as it follows. Under the list, the four figures that prove it.
const ROWS = [
  { k: 's1', href: '/services#district-cooling', img: '/images/project-illustrations/large-diameter-pipe-install.webp' },
  { k: 's2', href: '/services#district-cooling', img: '/images/project-illustrations/saadiyat-flushing-equipment.webp' },
  { k: 's3', href: '/services#district-cooling', img: '/images/home/ets-valves.jpg' },
  { k: 's4', href: '/industries/infrastructure', img: '/images/project-illustrations/shindagha-pipe-trench-shoring.webp' },
  { k: 's5', href: '/services#mep', img: '/images/projects/tecom-mechanical-room.jpg' },
] as const;

export default function LxServices() {
  const t = useTranslations('Home3.services');
  const reduce = useReducedMotion();
  const [hover, setHover] = useState<number | null>(null);
  const list = useRef<HTMLUListElement>(null);
  const x = useMotionValue(0), y = useMotionValue(0), tilt = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 26 });
  const sy = useSpring(y, { stiffness: 220, damping: 26 });
  const rot = useSpring(tilt, { stiffness: 120, damping: 18 });
  const lastX = useRef(0);

  const onMove = (e: React.PointerEvent) => {
    const box = list.current?.getBoundingClientRect();
    if (!box) return;
    x.set(e.clientX - box.left);
    y.set(e.clientY - box.top);
    tilt.set(Math.max(-8, Math.min(8, (e.clientX - lastX.current) * 0.5)));
    lastX.current = e.clientX;
  };

  return (
    <section data-section="services" className="relative bg-[#0e0f11] text-white rounded-[28px] md:rounded-[48px] pt-24 md:pt-40 pb-6 md:pb-8">
      <div className={`${FRAME} grid lg:grid-cols-12 gap-x-8 gap-y-8 items-end`}>
        <h2 className={`${DISPLAY} lg:col-span-8 text-[11vw] sm:text-[8vw] lg:text-[5.4vw]`}>
          <MaskLines lines={splitTwo(t('title'))} />
        </h2>
        <Rise className="lg:col-span-4">
          <p className="text-[17px] md:text-[18px] leading-[1.55] text-white max-w-[40ch]">{t('text')}</p>
        </Rise>
      </div>

      <ul ref={list} onPointerMove={onMove} onPointerLeave={() => setHover(null)} className={`relative ${FRAME} mt-16 md:mt-28`}>
        {ROWS.map((r, i) => (
          <Rise as="li" key={r.k} delay={i * 0.05}>
            <Link
              href={r.href}
              onPointerEnter={() => setHover(i)}
              onFocus={() => setHover(null)}
              className="group grid md:grid-cols-12 gap-x-8 gap-y-2 items-baseline py-5 md:py-7 px-3 md:px-5 -mx-3 md:-mx-5 rounded-[16px] hover:bg-white/[0.05] transition-colors duration-300 focus-ring"
            >
              <span className={`${DISPLAY} md:col-span-8 text-[9.5vw] sm:text-[7vw] md:text-[4.6vw] leading-[1] inline-flex items-center gap-4 transition-[color,transform] duration-500 ${hover === null || hover === i ? 'text-white' : 'text-white/35'} md:group-hover:translate-x-3 rtl:md:group-hover:-translate-x-3`}>
                <span className="w-3 h-3 md:w-4 md:h-4 shrink-0 rounded-full bg-accent scale-0 group-hover:scale-100 transition-transform duration-500" aria-hidden="true" />
                {t(r.k)}
              </span>
              <span className="md:col-span-4 text-[16px] md:text-[17px] leading-[1.5] text-white/80 max-w-[36ch]">{t(`${r.k}t`)}</span>
            </Link>
          </Rise>
        ))}

        {/* the photograph that follows the pointer (mouse only) */}
        {!reduce && (
          <motion.div
            className="hidden lg:block pointer-events-none absolute top-0 left-0 z-10 w-0 h-0"
            style={{ x: sx, y: sy }}
            aria-hidden="true"
          >
            <div className="absolute w-[22vw] aspect-[4/5] -translate-x-1/2 -translate-y-1/2">
              <motion.div
                className="relative w-full h-full overflow-hidden rounded-[18px]"
                style={{ rotate: rot }}
                animate={{ scale: hover === null ? 0 : 1, opacity: hover === null ? 0 : 1 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              >
                {ROWS.map((r, i) => (
                  <Image key={r.k} src={r.img} alt="" fill sizes="22vw" className={`object-cover transition-opacity duration-300 ${hover === i ? 'opacity-100' : 'opacity-0'}`} />
                ))}
              </motion.div>
            </div>
          </motion.div>
        )}
      </ul>

      <div className={`${FRAME} mt-24 md:mt-40`}>
        <Rise><h3 className="text-[22px] md:text-[26px] font-medium tracking-[-0.02em]">{t('numbers')}</h3></Rise>
        <ul className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
          {(['n1', 'n2', 'n3', 'n4'] as const).map((n, i) => (
            <Rise as="li" key={n} delay={i * 0.07} className="rounded-[20px] bg-white/[0.06] p-5 md:p-7 min-h-[200px] md:min-h-[260px] flex flex-col justify-between">
              <CountUp value={t(`${n}v`)} className={`${DISPLAY} text-[15vw] sm:text-[10vw] lg:text-[5.6vw] text-white`} />
              <span className="mt-6 block text-[16px] md:text-[17px] leading-[1.4] text-white/85 max-w-[22ch]">{t(n)}</span>
            </Rise>
          ))}
        </ul>
      </div>
    </section>
  );
}

function splitTwo(s: string) {
  const w = s.split(' ');
  let n = 0;
  for (let i = 0; i < w.length; i++) { n += w[i].length + 1; if (n >= s.length / 2) return [w.slice(0, i + 1).join(' '), w.slice(i + 1).join(' ')]; }
  return [s];
}

// Counts up once when seen, keeping the figure's own format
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
      const k = Math.min(1, (now - start) / 1600);
      const n = Math.round(target * (1 - Math.pow(1 - k, 4)));
      setShown(value.replace(/[\d,]+/, n.toLocaleString('en-US')));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, reduce, target, value]);
  return <span ref={ref} className={`${className} block tabular-nums`} dir="ltr">{shown}</span>;
}
