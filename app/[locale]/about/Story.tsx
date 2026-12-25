'use client';

import Image from 'next/image';
import { Fragment, useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Label, SERIF } from '@/components/home/ui';
import styles from './Story.module.css';

export default function Story({ founded }: { founded: number }) {
  const t = useTranslations('AboutPage');
  const root = useRef<HTMLDivElement>(null);
  const introEnd = useRef<HTMLDivElement>(null);
  const [showFounding, setShowFounding] = useState(false);
  const [active, setActive] = useState(0);
  const chapters = [
    { image: 'flushing', label: t('storyEyebrow'), title: t('storyHeadline'), alt: t('flushingAlt'), body: [t('storyP1'), t('storyP2')] },
    { image: 'modular-mep', label: t('disc4'), title: t('storyMepTitle'), alt: t('storyMepAlt'), body: [t('storyMepText')] },
    { image: 'mains', label: t('disc6'), title: t('storyInfraTitle'), alt: t('storyInfraAlt'), body: [t('storyInfraText')] },
  ];

  useEffect(() => {
    // Reserve the bottom of the viewport for the label only after the introduction fits.
    const introObserver = new IntersectionObserver(([entry]) => {
      setShowFounding(entry.isIntersecting);
    }, { rootMargin: '1000% 0px -110px' });
    introObserver.observe(introEnd.current!);
    const blocks = Array.from(root.current!.querySelectorAll('article'));
    const desktop = matchMedia('(min-width: 1024px) and (prefers-reduced-motion: no-preference)');
    // Switch when the next paragraph reaches the reading area, including on reverse scroll.
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) setActive(blocks.indexOf(entry.target as HTMLElement));
      }
    }, { rootMargin: '-42% 0px -42% 0px' });
    function sync() {
      observer.disconnect();
      if (desktop.matches) blocks.forEach(block => observer.observe(block));
    }
    sync();
    desktop.addEventListener('change', sync);
    return () => {
      introObserver.disconnect();
      desktop.removeEventListener('change', sync);
      observer.disconnect();
    };
  }, []);

  return (
    <div className="overflow-clip pt-8 lg:pt-24">
      <div ref={root} className={styles.story}>
        {chapters.map(({ image, label, title, alt, body }, i) => (
          <Fragment key={image}>
            <article className={styles.copy}>
              <Label light>{label}</Label>
              <h2 id={i === 0 ? 'story-title' : undefined} className={`${SERIF} mt-6 text-[clamp(2.6rem,5vw,6rem)] leading-[1.02] rtl:leading-tight text-balance max-w-[15ch]`}>{title}</h2>
              <div className="mt-7 space-y-4 text-base md:text-lg leading-relaxed text-card/80 max-w-[52ch]">
                {body.map(text => <p key={text}>{text}</p>)}
              </div>
              {i === 0 && <div ref={introEnd} aria-hidden="true" className="h-px" />}
            </article>
            <div className={`${styles.visual} ${i === active ? styles.active : ''}`}>
              {/* fill needs a relative parent; the visual itself is sticky on wide screens */}
              <div className="absolute inset-0"><div className="relative h-full w-full">
                <Image src={`/images/scenes/${image}.webp`} alt={alt} fill sizes="(min-width:1024px) 55vw, 100vw" />
              </div></div>
            </div>
          </Fragment>
        ))}
      </div>
      <div className={`${styles.founding} flex items-center gap-3 text-card/60 motion-safe:transition-opacity ${showFounding ? 'opacity-100' : 'opacity-0'}`}>
        <span dir="ltr" className={`${SERIF} text-2xl md:text-3xl leading-none`}>{founded}</span>
        <span className="border-s border-card/25 ps-3 text-xs tracking-wide">{t('foundedIn')}</span>
      </div>
    </div>
  );
}
