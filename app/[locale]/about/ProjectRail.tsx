'use client';

import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';
import { Link } from '@/i18n/navigation';
import { FRAME, useReducedMotion } from '@/components/era/kit';
import { SERIF } from '@/components/home/ui';
import { projects, type Locale } from '@/lib/projects';

export default function ProjectRail() {
  const t = useTranslations('AboutPage');
  const locale = useLocale() as Locale;
  const section = useRef<HTMLElement>(null);
  const rail = useRef<HTMLUListElement>(null);
  const reduce = useReducedMotion();
  const [edge, setEdge] = useState<'start' | 'end' | null>('start');

  useEffect(() => {
    const root = section.current;
    const list = rail.current;
    const panel = list?.parentElement;
    if (!root || !list || !panel || reduce) return;

    let travel = 0;
    let distance = 0;
    let top = 0;
    const sign = getComputedStyle(list).direction === 'rtl' ? -1 : 1;

    const sync = () => {
      const progress = top - root.getBoundingClientRect().top;
      if (progress < -window.innerHeight || progress > distance + window.innerHeight) return;
      list.scrollLeft = sign * travel * Math.min(1, Math.max(0, progress / distance));
    };

    const measure = () => {
      travel = list.scrollWidth - list.clientWidth;
      // Keep the gallery in view while the page moves through the projects.
      distance = Math.max(1, Math.round(travel * 0.65));
      top = Math.round((window.innerHeight - panel.offsetHeight) / 2);
      panel.style.top = top + 'px';
      root.style.height = panel.offsetHeight + distance + 'px';
      sync();
    };

    const observer = new ResizeObserver(measure);
    observer.observe(panel);
    measure();
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', sync, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', sync);
      root.style.height = '';
      panel.style.top = '';
    };
  }, [reduce, locale]);

  function move(direction: number) {
    const list = rail.current;
    if (!list) return;
    const step = list.children[1].getBoundingClientRect().left - list.children[0].getBoundingClientRect().left;
    list.scrollBy({ left: direction * step, behavior: reduce ? 'instant' : 'smooth' });
  }

  return (
    <section ref={section} className="bg-muted [--color-accent:var(--color-muted-foreground)]" aria-labelledby="project-walk">
      <div className={`${FRAME} sticky py-16 md:py-24`}>
        <div className="flex items-end justify-between gap-4 mb-8">
          <h2 id="project-walk" className={`${SERIF} text-[clamp(2rem,4vw,4.5rem)] leading-tight text-balance`}>{t('galleryTitle')}</h2>
          <div className="hidden motion-reduce:flex gap-2">
            {([-1, 1] as const).map(d => (
              <button key={d} type="button" aria-label={t(d < 0 ? 'galleryPrev' : 'galleryNext')}
                disabled={edge === (d < 0 ? 'start' : 'end')} onClick={() => move(d)}
                className="size-11 rounded-full border border-foreground/30 enabled:hover:bg-foreground enabled:hover:text-card disabled:opacity-30 focus-ring transition-colors">
                <span aria-hidden="true" className="block rtl:rotate-180 text-xl">{d < 0 ? '←' : '→'}</span>
              </button>
            ))}
          </div>
        </div>
        <ul ref={rail} className="flex gap-5 overflow-x-auto overflow-y-hidden no-scrollbar motion-reduce:snap-x motion-reduce:snap-mandatory"
          onScroll={({ currentTarget: el }) => {
            if (!reduce) return;
            const x = Math.abs(el.scrollLeft);
            setEdge(x < 2 ? 'start' : x + el.clientWidth >= el.scrollWidth - 2 ? 'end' : null);
          }}>
          {projects.map(project => (
            <li key={project.slug} className="shrink-0 snap-start w-[86%] md:w-[calc((100%-20px)/2)] lg:w-[calc((100%-40px)/3)]">
              <Link href={`/projects/${project.slug}`} className="group block focus-visible:outline focus-visible:-outline-offset-2 focus-visible:outline-accent">
                <div className="relative aspect-[4/3] overflow-hidden rounded-xl">
                  <Image src={project.image} fill alt="" sizes="(min-width:1024px) 30vw, (min-width:768px) 45vw, 85vw" className="object-cover motion-safe:transition-transform duration-700 group-hover:scale-105" />
                </div>
                <div className="flex items-center justify-between gap-3 text-sm mt-4 text-muted-foreground">
                  {project.location[locale]}<span className="group-hover:text-foreground group-hover:underline underline-offset-4">{t('galleryView')} <span className="inline-block rtl:-scale-x-100">↗</span></span>
                </div>
                <h3 className={`${SERIF} mt-2 text-2xl lg:text-[1.8rem] leading-tight text-balance`}>{project.title[locale]}</h3>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
