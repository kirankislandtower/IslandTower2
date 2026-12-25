'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import styles from './stack-cards.module.css';

// The district cooling services as a stack of cards. Each card pins just
// below the menu, a step lower than the one before, and the next card slides
// up over it; the card beneath eases back (a little smaller, a little dimmer)
// so the pile reads as depth. With reduced motion they are plain cards.
export type StackItem = { title: string; desc: string; img: string };

export default function StackCards({ items, label }: { items: StackItem[]; label: string }) {
  const box = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const list = box.current;
    if (!list || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cards = Array.from(list.querySelectorAll<HTMLElement>('[data-card]'));
    let frame = 0;
    const draw = () => {
      frame = 0;
      cards.forEach((card, i) => {
        const next = cards[i + 1];
        if (!next) { card.style.setProperty('--under', '0'); return; }
        // how far the next card has climbed over this one, 0..1
        const a = card.getBoundingClientRect();
        const b = next.getBoundingClientRect();
        const k = Math.min(1, Math.max(0, (a.bottom - b.top) / a.height));
        card.style.setProperty('--under', k.toFixed(4));
      });
    };
    const queue = () => { if (!frame) frame = requestAnimationFrame(draw); };
    draw();
    addEventListener('scroll', queue, { passive: true });
    addEventListener('resize', queue);
    return () => { cancelAnimationFrame(frame); removeEventListener('scroll', queue); removeEventListener('resize', queue); };
  }, []);

  return (
    <ol ref={box} className={styles.stack} aria-label={label}>
      {items.map((s, i) => (
        <li key={s.title} data-card className={styles.card} style={{ ['--i' as string]: i }}>
          <div className={styles.inner}>
            <div className={styles.copy}>
              <span className="font-mono text-[12px] tracking-[.14em] text-foreground/45" dir="ltr">
                <span className="text-accent">{String(i + 1).padStart(2, '0')}</span> / {String(items.length).padStart(2, '0')}
              </span>
              <h3 className="mt-6 type-display text-[clamp(2rem,3.6vw,4.2rem)] leading-[1.02] text-balance">{s.title}</h3>
              <p className="mt-6 text-[15px] md:text-[17px] leading-[1.6] text-foreground/70 max-w-[46ch]">{s.desc}</p>
            </div>
            <div className={styles.photo}>
              <Image src={s.img} alt="" fill sizes="(min-width: 1024px) 52vw, 100vw" className="object-cover" />
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}
