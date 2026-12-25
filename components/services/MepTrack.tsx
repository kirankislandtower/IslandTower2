'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import Part from '@/components/engineering/Part';
import { Label } from '@/components/home/ui';
import styles from './mep-track.module.css';

// MEP on the Services page, in two moves. First a scene: the fan, large,
// turning with the scroll in front of the headline set huge in outline,
// the two lines sliding apart. Then the services as a row of cards: the
// section holds while the row travels sideways, and a giant outlined word
// runs the other way behind it. Below 1024px, or with reduced motion, the
// row is simply a list.
export type MepItem = { title: string; desc: string; media: ReactNode };

export default function MepTrack({ label, title, text, word, hint, items }: { label: string; title: string; text: string; word: string; hint: string; items: MepItem[] }) {
  const track = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const marquee = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const box = track.current;
    const strip = row.current;
    if (!box || !strip) return;
    const wide = matchMedia('(min-width: 1024px) and (prefers-reduced-motion: no-preference)');
    let travel = 0;
    let frame = 0;
    const size = () => {
      if (!wide.matches) {
        box.style.height = '';
        strip.style.transform = '';
        if (marquee.current) marquee.current.style.transform = '';
        return;
      }
      travel = Math.max(0, strip.scrollWidth - innerWidth);
      // one screen to arrive, then as much scroll as the row has to travel
      box.style.height = `${innerHeight + travel}px`;
      move();
    };
    const move = () => {
      frame = 0;
      if (!wide.matches) return;
      const r = box.getBoundingClientRect();
      const p = travel ? Math.min(1, Math.max(0, -r.top / travel)) : 0;
      const dir = document.dir === 'rtl' ? 1 : -1;
      strip.style.transform = `translate3d(${dir * p * travel}px,0,0)`;
      if (marquee.current) marquee.current.style.transform = `translate3d(${-dir * (p * 30 - 15)}vw,0,0)`;
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
    };
    const queue = () => { if (!frame) frame = requestAnimationFrame(move); };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(strip);
    addEventListener('resize', size);
    addEventListener('scroll', queue, { passive: true });
    wide.addEventListener('change', size);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(frame);
      removeEventListener('resize', size);
      removeEventListener('scroll', queue);
      wide.removeEventListener('change', size);
    };
  }, []);

  const lines = title.split(/\s+(?=for\b|لـ|ل\s)/i);

  return (
    <section tabIndex={-1} id="mep" className={`${styles.mep} bg-foreground text-card scroll-mt-0`}>
      {/* the scene: the fan in front of the headline in outline */}
      <div className={styles.scene}>
        <div aria-hidden="true" className={styles.outline}>
          <span>{lines[0]}</span>
          <span>{lines.slice(1).join(' ') || lines[0]}</span>
        </div>
        <Part kind="fan" className={styles.fan} />
        <div className={styles.caption}>
          <div>
            <Label light>{label}</Label>
            <h2 className="mt-5 type-display text-[clamp(2.2rem,4vw,4.6rem)] leading-[1.02] text-balance max-w-[14ch]">{title}</h2>
          </div>
          <p className="text-[16px] md:text-[18px] leading-[1.6] text-card/70 max-w-[46ch]">{text}</p>
        </div>
      </div>

      {/* the services, travelling sideways */}
      <div ref={track} className={styles.track}>
        <div className={styles.pin}>
          <div ref={marquee} aria-hidden="true" className={styles.word}>{word} · {word} · {word}</div>
          <div ref={row} className={styles.row}>
            <div className={styles.lead}>
              <span className="font-mono text-[12px] tracking-[.14em] text-card/50" dir="ltr">{String(items.length).padStart(2, '0')}</span>
              <p className="mt-4 type-display text-[clamp(2rem,3.2vw,3.6rem)] leading-[1.05]">{word}</p>
              <p className="mt-6 inline-flex items-center gap-3 type-label text-card/55">
                {hint}
                <svg aria-hidden="true" width="28" height="12" viewBox="0 0 28 12" fill="none" stroke="currentColor" strokeWidth="1.4" className="rtl:-scale-x-100"><path d="M0 6h26M21 1l5 5-5 5" /></svg>
              </p>
            </div>
            {items.map((s, i) => (
              <article key={s.title} className={`${styles.card} group`}>
                <div className={styles.media}>{s.media}</div>
                <div className="mt-6 flex items-baseline gap-4">
                  <span className="shrink-0 font-mono text-sm tabular-nums text-accent" dir="ltr">{String(i + 1).padStart(2, '0')}</span>
                  <div>
                    <h3 className="type-display text-[clamp(1.6rem,2.1vw,2.5rem)] leading-[1.08] text-balance">{s.title}</h3>
                    <p className="mt-3 text-[15px] leading-relaxed text-card/70 text-pretty">{s.desc}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
          <span aria-hidden="true" className={styles.progress}><span ref={bar} /></span>
        </div>
      </div>
    </section>
  );
}
