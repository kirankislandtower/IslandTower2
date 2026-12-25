'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import styles from './gallery-rows.module.css';

// The gallery as two rows that glide in opposite directions as the page
// scrolls, wider than the screen so the edges are always full. Each photo
// opens the lightbox; its caption shows on hover.
export type GalleryPhoto = { src: string; caption: string; wide?: boolean };

export default function GalleryRows({ photos, onOpen, openLabel }: { photos: GalleryPhoto[]; onOpen: (i: number) => void; openLabel: string }) {
  const box = useRef<HTMLDivElement>(null);
  const half = Math.ceil(photos.length / 2);
  const rows = [photos.slice(0, half).map((p, i) => ({ p, i })), photos.slice(half).map((p, i) => ({ p, i: i + half }))];

  useEffect(() => {
    const el = box.current;
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const [a, b] = Array.from(el.querySelectorAll<HTMLElement>('[data-row]'));
    let frame = 0;
    const move = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height)));
      const dir = document.dir === 'rtl' ? -1 : 1;
      const span = (row: HTMLElement) => Math.max(0, row.scrollWidth - el.clientWidth);
      a.style.transform = `translate3d(${dir * -p * span(a)}px,0,0)`;
      b.style.transform = `translate3d(${dir * -(1 - p) * span(b)}px,0,0)`;
    };
    const queue = () => { if (!frame) frame = requestAnimationFrame(move); };
    move();
    addEventListener('scroll', queue, { passive: true });
    addEventListener('resize', queue);
    return () => { cancelAnimationFrame(frame); removeEventListener('scroll', queue); removeEventListener('resize', queue); };
  }, []);

  return (
    <div ref={box} className={styles.rows}>
      {rows.map((row, r) => (
        <div key={r} data-row className={styles.row}>
          {row.map(({ p, i }) => (
            <button key={p.src} type="button" onClick={() => onOpen(i)} aria-label={`${openLabel}: ${p.caption}`}
              className={`${styles.photo} ${p.wide ? styles.wide : ''} group focus-ring`}>
              <Image src={p.src} alt="" fill sizes="(min-width: 768px) 34vw, 70vw" className="object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-[1.05]" />
              <span className={styles.caption}>{p.caption}</span>
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}
