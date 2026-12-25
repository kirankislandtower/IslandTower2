'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import ServiceIndex from '@/components/page/ServiceIndex';
import styles from './dig-down.module.css';

// Infrastructure, told as a dig. Wide screens: the section holds while a red
// marker sinks down a depth ruler beside the steps (in the order the work
// happens), and each step's photograph opens from the top down under a strip
// of road, like a trench being cut. The ruler carries no invented depths:
// road level, then plain ticks. Phones keep the simple indexed list.
export type DigItem = { title: string; desc?: string; img: string };

export default function DigDown({ items, roadLabel }: { items: DigItem[]; roadLabel: string }) {
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0;
    const draw = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const run = r.height - innerHeight;
      const p = still ? 1 : run > 0 ? Math.min(1, Math.max(0, -r.top / run)) : 0;
      el.style.setProperty('--p', p.toFixed(4));
      // each step owns an equal slice; within it the photo opens over the first 70%
      const n = items.length;
      const at = Math.min(n - 1, Math.floor(p * n));
      el.style.setProperty('--open', Math.min(1, (p * n - at) / 0.7).toFixed(4));
      setActive(at);
    };
    const queue = () => { if (!frame) frame = requestAnimationFrame(draw); };
    draw();
    addEventListener('scroll', queue, { passive: true });
    addEventListener('resize', queue);
    return () => { cancelAnimationFrame(frame); removeEventListener('scroll', queue); removeEventListener('resize', queue); };
  }, [items.length]);

  return (
    <>
      <div ref={track} className={`${styles.track} hidden lg:block`} style={{ height: `${100 + items.length * 70}svh` }}>
        <div className={styles.pin}>
          {/* the depth ruler: road level, ticks, a red marker that sinks */}
          <div className={styles.ruler} aria-hidden="true">
            <span className={styles.road}>{roadLabel}</span>
            <span className={styles.scale} />
            <span className={styles.marker} />
          </div>

          <ol className={styles.steps}>
            {items.map((s, i) => (
              <li key={s.title} className={`${styles.step} ${i === active ? styles.on : ''} ${i < active ? styles.done : ''}`}>
                <span className="font-mono text-[12px] tabular-nums" dir="ltr">{String(i + 1).padStart(2, '0')}</span>
                <span className={styles.stepTitle}>{s.title}</span>
              </li>
            ))}
          </ol>

          <div className={styles.stage}>
            <div className={styles.asphalt} aria-hidden="true"><span /></div>
            <div className={styles.frame}>
              {items.map((s, i) => (
                <div key={s.img} className={`${styles.shot} ${i < active ? styles.past : ''} ${i === active ? styles.current : ''}`} aria-hidden={i !== active}>
                  <Image src={s.img} alt={i === active ? s.title : ''} fill sizes="52vw" className="object-cover" />
                </div>
              ))}
            </div>
            <div className={styles.caption}>
              <p className="type-display text-[clamp(1.8rem,2.6vw,3rem)] leading-[1.06] text-balance">{items[active].title}</p>
              {items[active].desc && <p className="mt-3 text-[15px] leading-relaxed text-foreground/70 max-w-[52ch]">{items[active].desc}</p>}
            </div>
          </div>
        </div>
      </div>
      <div className="lg:hidden">
        <ServiceIndex items={items} />
      </div>
    </>
  );
}
