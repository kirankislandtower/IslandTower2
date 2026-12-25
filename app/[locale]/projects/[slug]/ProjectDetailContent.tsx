'use client';

import { FRAME as GUTTER } from '@/components/era/kit';

import BrandedScene from './BrandedScene';
import Image from 'next/image';
import { useEffect, useRef } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { ArrowCircle, Label, Pill, Rise } from '@/components/home/ui';
import { RevealWords, PageShell, useQuote } from '@/components/page/kit';
import { wireframeFor } from '@/components/projects/DrawnToBuilt';
import { projects, localizeProject, type Locale, type LocalizedProject } from '@/lib/projects';
import styles from './detail.module.css';

// One project, in the Projects page's language: the photograph arrives as
// its own line drawing and is swept into view; the value and the facts; the
// scope read beside a red pipe that fills down the page; the gallery; a card
// to start a similar job; and the next project, full width.
export default function ProjectDetailContent({ project }: { project: LocalizedProject }) {
  return <PageShell><Detail project={project} /></PageShell>;
}

function Detail({ project }: { project: LocalizedProject }) {
  const t = useTranslations('ProjectDetail');
  const visuals = useTranslations('ProjectsPage');
  const p = useTranslations('Pages');
  const locale = useLocale() as Locale;
  const openQuote = useQuote();

  // Moving to another project (the Next link) starts it at the top, from
  // its opening, not at the scroll position of the page before.
  useEffect(() => {
    window.__lenis?.scrollTo(0, { immediate: true, force: true });
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  }, [project.slug]);

  const index = projects.findIndex((x) => x.slug === project.slug);
  const next = localizeProject(projects[(index + 1) % projects.length], locale);

  const facts = [
    project.client && { k: t('client'), v: project.client },
    project.consultant && { k: t('consultant'), v: project.consultant },
    { k: t('location'), v: project.location },
    { k: t('category'), v: project.category },
  ].filter(Boolean) as { k: string; v: string }[];

  return (
    <>
      <Hero project={project} back={t('allProjects')} note={visuals('illustration')} />

      <div className="bg-foreground text-card">
        {/* the value, then the facts on hairlines */}
        <section className={`${GUTTER} pt-20 md:pt-28`}>
          <div className="grid md:grid-cols-12 gap-x-6 gap-y-10 items-end">
            {project.contractValue && (
              <Rise className="md:col-span-5">
                <span className="type-label text-card/50">{t('contractValue')}</span>
                <span className="block mt-3 type-display text-[clamp(3rem,7vw,7.5rem)] leading-[.95]" dir="ltr">{project.contractValue}</span>
              </Rise>
            )}
            <dl className={`grid grid-cols-2 gap-x-6 gap-y-7 ${project.contractValue ? 'md:col-span-6 md:col-start-7' : 'md:col-span-12 md:grid-cols-4'}`}>
              {facts.map((f, i) => (
                <Rise key={f.k} delay={i * 0.05}>
                  <div className="border-t border-white/20 pt-4">
                    <dt className="type-label text-card/50">{f.k}</dt>
                    <dd className="mt-2 text-base lg:text-lg font-medium">{f.v}</dd>
                  </div>
                </Rise>
              ))}
            </dl>
          </div>
        </section>

        {/* the scope, read beside a pipe that fills as the reader goes */}
        <Scope label={t('scopeOfWork')} lead={project.description} copy={project.scope}>
          {project.illustration && (
            <figure className="mt-14">
              <BrandedScene scene={project.illustration} alt={project.title} />
              <figcaption className="mt-2 text-xs text-card/60">{t('illustration')}</figcaption>
            </figure>
          )}
        </Scope>

        {project.gallery.length > 0 && (
          <section className={`${GUTTER} pb-24 md:pb-36`}>
            <Rise><Label light>{t('gallery')}</Label></Rise>
            <div className="mt-8 grid sm:grid-cols-2 gap-4 md:gap-6">
              {project.gallery.slice(0, 4).map((src, i) => (
                <Tilted key={src + i} side={i % 2 ? 1 : -1}>
                  <div className="relative aspect-[4/3] overflow-clip rounded-[12px] md:rounded-[16px] bg-white/5">
                    <Image src={src} alt={project.title} fill sizes="(min-width: 640px) 50vw, 100vw" className="object-cover" />
                  </div>
                  {src.startsWith('/images/project-illustrations/') && (
                    <p className="mt-3 text-sm text-card/60">{visuals('illustration')}</p>
                  )}
                </Tilted>
              ))}
            </div>
          </section>
        )}

        {/* start a similar job */}
        <section className={`${GUTTER} pb-24 md:pb-36 flex justify-center`}>
          <Rise className="w-full max-w-[620px]">
            <div className="rounded-[14px] bg-card/[0.06] border border-card/10 p-4 md:p-5 flex gap-5 items-center">
              <span className="relative shrink-0 w-[96px] h-[120px] rounded-[8px] overflow-hidden">
                <Image src="/images/project-illustrations/hse-safety-briefing-difc.webp" alt="" fill sizes="96px" className="object-cover" />
              </span>
              <div>
                <Label light>{p('readyLabel')}</Label>
                <p className="mt-3 text-[17px] font-medium">{t('ctaHeadline')}</p>
                <p className="mt-1 text-[13px] font-medium text-card/65">{t('ctaSubtitle')}</p>
                <div className="mt-4"><Pill onClick={openQuote} variant="accent">{t('getQuote')}</Pill></div>
              </div>
            </div>
          </Rise>
        </section>
      </div>

      <Next x={next} label={t('nextProject')} cta={p('readCase')} />
    </>
  );
}

// The opening: a drawing grid, the photo's own line drawing, then the
// photograph swept in behind a red scan line; it settles as the page scrolls.
function Hero({ project, back, note }: { project: LocalizedProject; back: string; note: string }) {
  const box = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = box.current;
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    const move = () => {
      frame = 0;
      const k = Math.min(1, Math.max(0, scrollY / innerHeight));
      el.style.setProperty('--k', k.toFixed(4));
    };
    const queue = () => { if (!frame) frame = requestAnimationFrame(move); };
    addEventListener('scroll', queue, { passive: true });
    return () => { cancelAnimationFrame(frame); removeEventListener('scroll', queue); };
  }, []);
  return (
    <section ref={box} className={`${styles.hero} relative h-[100svh] min-h-[620px] overflow-clip bg-[#121311] text-card`}>
      <div className={styles.media} aria-hidden="true">
        <Image src={wireframeFor(project.image)} alt="" fill priority sizes="100vw" className={`${styles.wire} object-cover`} />
        <Image src={project.image} alt="" fill priority sizes="100vw" className={`${styles.photo} object-cover`} />
        <span className={styles.scan} />
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-[#121311] via-[#121311]/30 to-[#121311]/35" aria-hidden="true" />
      <div className={`${GUTTER} relative h-full flex flex-col justify-between pt-[120px] md:pt-[136px] pb-12 md:pb-16`}>
        <Link href="/projects" className="self-start inline-flex items-center gap-2 type-action text-card/75 hover:text-card transition-colors focus-ring">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="rtl:-scale-x-100"><line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" /></svg>
          {back}
        </Link>
        <div className={styles.title}>
          <Label light>{[project.client, project.category].filter(Boolean).join(' · ')}</Label>
          <h1 className="mt-5 type-display text-[clamp(2.4rem,5.4vw,6.6rem)] leading-[1.02] rtl:leading-tight max-w-[22ch] text-balance">
            <RevealWords text={project.title} />
          </h1>
          <p className="mt-5 text-[13px] font-medium text-card/55">{note}</p>
        </div>
      </div>
    </section>
  );
}

// Scope of work: the label holds beside the text while a red pipe fills
// down the side of it as the reader goes.
function Scope({ label, lead, copy, children }: { label: string; lead: string; copy: string; children?: React.ReactNode }) {
  const box = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { el.style.setProperty('--fill', '1'); return; }
    let frame = 0;
    const fill = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const v = (innerHeight * 0.7 - r.top) / r.height;
      el.style.setProperty('--fill', Math.min(1, Math.max(0, v)).toFixed(4));
    };
    const queue = () => { if (!frame) frame = requestAnimationFrame(fill); };
    fill();
    addEventListener('scroll', queue, { passive: true });
    return () => { cancelAnimationFrame(frame); removeEventListener('scroll', queue); };
  }, []);
  return (
    <section ref={box} className={`${GUTTER} ${styles.scope} py-24 md:py-40`}>
      <div className="grid md:grid-cols-12 gap-x-6 gap-y-8">
        <div className="md:col-span-4">
          <h2 className="md:sticky md:top-[140px]"><Label light>{label}</Label></h2>
        </div>
        <div className={`md:col-span-7 md:col-start-6 relative ps-8 md:ps-12 ${styles.rail}`}>
          <p className="type-display text-[clamp(1.6rem,2.6vw,2.6rem)] leading-[1.25]"><RevealWords text={lead} /></p>
          <Rise delay={0.08}><p className="mt-8 type-copy text-card/70">{copy}</p></Rise>
          {children}
        </div>
      </div>
    </section>
  );
}

// A gallery photograph: arrives slightly turned and settles straight.
function Tilted({ children, side }: { children: React.ReactNode; side: 1 | -1 }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { el.dataset.in = ''; io.disconnect(); }
    }, { rootMargin: '0px 0px -12% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} className={`${styles.tilted} ${side > 0 ? styles.tiltRight : styles.tiltLeft}`}>{children}</div>;
}

// The next project, full width: its photograph and its name set large.
function Next({ x, label, cta }: { x: LocalizedProject; label: string; cta: string }) {
  return (
    <Link href={`/projects/${x.slug}`} className={`${styles.next} group relative block h-[78svh] min-h-[520px] overflow-clip bg-foreground text-card focus-ring`}>
      <Image src={x.image} alt="" fill sizes="100vw" className="object-cover transition-transform duration-[1.6s] ease-out group-hover:scale-[1.05]" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/25 transition-colors duration-700 group-hover:from-black/70" aria-hidden="true" />
      <div className={`${GUTTER} relative h-full flex flex-col justify-end pb-12 md:pb-16`}>
        <Label light>{label}</Label>
        <span className="mt-5 block type-display text-[clamp(2.4rem,6vw,7rem)] leading-[1] max-w-[18ch] text-balance">{x.title}</span>
        <span className="mt-8 inline-flex items-center gap-3 type-action">
          <ArrowCircle className="bg-accent text-white transition-transform duration-500 group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
          {cta}
        </span>
      </div>
    </Link>
  );
}
