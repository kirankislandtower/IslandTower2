'use client';

import { FRAME as GUTTER } from '@/components/era/kit';

import { useEffect, useMemo, useRef, useState } from 'react';
import ScatterHero from '@/components/page/ScatterHero';
import GrowText from '@/components/page/GrowText';
import Image from 'next/image';
import { AnimatePresence, m as motion, useInView } from 'framer-motion';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { ArrowCircle, Drift, EASE, Label, Rise, SERIF, SoftReveal } from '@/components/home/ui';
import { BigQuote, PageShell } from '@/components/page/kit';
import { projects as allProjects, localizeProject, type LocalizedProject, type Locale } from '@/lib/projects';
import { isPortraitIllustration } from '@/lib/projectIllustrations';
import { sitePhotos, siteVideos } from '@/lib/media';

// Jump links follow the core projects, other projects and photo gallery.
const MARKS = ['empower', 'emicool', 'emaar', 'rta', 'dubai-municipality'];

export default function ProjectsContent() {
  const t = useTranslations('ProjectsPage');
  const p = useTranslations('Pages');
  const d = useTranslations('ProjectDetail');
  const a = useTranslations('AboutPage');
  const locale = useLocale() as Locale;
  const [open, setOpen] = useState<number | null>(null);

  const all = useMemo(() => allProjects.map((x) => localizeProject(x, locale)), [locale]);
  const core = all.filter((x) => x.tier === 'core');
  const other = all.filter((x) => x.tier === 'other');
  // The largest contract leads the core projects
  const featured = core[0];
  const rest = core.slice(1);
  const rows: LocalizedProject[][] = [];
  for (let i = 0; i < rest.length; i += 2) rows.push(rest.slice(i, i + 2));

  const sections = [
    { id: 'core', label: t('navCore'), count: core.length },
    { id: 'other', label: t('navOther'), count: other.length },
    { id: 'photos', label: t('navPhotos'), count: sitePhotos.length },
  ];

  return (
    <SoftReveal>
      <PageShell>
        <ScatterHero
          label={t('eyebrow')}
          title={t('heroTitle')}
          video={siteVideos[0]?.src}
          poster={siteVideos[0]?.poster ?? '/images/projects/waterfront-cooling-mains.webp'}
          startPaused
          hideTitle
          fullBleed
          playbackLabels={{ play: t('playFilm'), pause: t('pauseFilm'), duration: '00:27' }}
          headingClassName="text-[8.25vw] md:text-[min(5.6vw,9.4svh)]"
        />
        <div className={`${GUTTER} py-8 md:py-12`}>
          <ul className="grid grid-cols-5 items-center gap-x-2 sm:gap-x-4 max-w-[640px] mx-auto isolate">
            {MARKS.map((m) => (
              <li key={m} className="relative h-10 md:h-[46px]">
                <Image src={`/images/clients/${m}.jpg`} alt="" fill sizes="84px" className="object-contain mix-blend-multiply" />
              </li>
            ))}
          </ul>
        </div>

        {/* Jump links to each part of the page */}
        <ProjectNav sections={sections} />

        {/* Our core projects */}
        <section data-reveal="off" id="core" className={`${GUTTER} scroll-mt-[150px] pt-14 md:pt-20 pb-24 md:pb-36`}>
          <SectionHead label={t('coreLabel')} title={t('coreTitle')} text={t('coreText')} note={t('imageNote')} />
          {featured && <Featured x={featured} badge={t('featured')} valueLabel={d('contractValue')} cta={p('readCase')} />}
          <div className="mt-14 md:mt-20 flex flex-col gap-14 md:gap-20">
            {rows.map((row, r) => {
              return (
                <div key={row[0].slug} className="grid md:grid-cols-12 gap-x-6 lg:gap-x-10 gap-y-16 items-start">
                  {row.map((x, i) => {
                    const wide = !isPortraitIllustration(x.image);
                    const n = 2 + r * 2 + i;
                    return (
                      <div key={x.slug} className={wide ? 'md:col-span-7' : `md:col-span-5 ${row.length > 1 ? 'md:mt-20' : ''}`}>
                        <Rise>
                          <Card x={x} n={n} tall={!wide} valueLabel={d('contractValue')} />
                        </Rise>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </section>

        {/* Our other projects */}
        <section data-reveal="off" id="other" className="scroll-mt-[150px] bg-muted">
          <div className={`${GUTTER} py-20 md:py-28`}>
            <SectionHead label={t('otherLabel')} title={t('otherTitle')} text={t('otherText')} note={t('imageNote')} />
            <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-12">
              {other.map((x, i) => (
                <li key={x.slug}>
                  <Rise delay={(i % 3) * 0.06}>
                    <SmallCard x={x} />
                  </Rise>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Illustrations based on site photos */}
        <section data-reveal="off" id="photos" className={`${GUTTER} scroll-mt-[150px] py-24 md:py-36`}>
          <SectionHead label={t('photosLabel')} title={t('photosTitle')} text={t('photosText')} />
          <ul className="grid grid-cols-2 md:grid-cols-4 auto-rows-[150px] sm:auto-rows-[200px] lg:auto-rows-[240px] grid-flow-dense gap-3 md:gap-4">
            {sitePhotos.map((ph, i) => (
              <li
                key={ph.src}
                className={ph.shape === 'wide' ? 'col-span-2' : ph.shape === 'tall' ? 'row-span-2' : ''}
              >
                <button
                  type="button"
                  onClick={() => setOpen(i)}
                  aria-label={`${t('openPhoto')}: ${ph.caption[locale]}`}
                  className="group relative block w-full h-full overflow-clip rounded-[10px] md:rounded-[14px] bg-foreground/10 cursor-zoom-in focus-ring"
                >
                  <Drift amount={5}>
                    <Image src={ph.src} alt="" fill sizes={ph.shape === 'wide' ? '(min-width: 768px) 50vw, 100vw' : '(min-width: 768px) 25vw, 50vw'} className="object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-[1.04]" />
                  </Drift>
                  <span className="absolute inset-x-0 bottom-0 p-3 md:p-4 bg-gradient-to-t from-black/70 to-transparent text-start text-[12px] md:text-[13px] font-medium leading-snug text-card opacity-100 md:opacity-0 md:group-hover:opacity-100 md:group-focus-visible:opacity-100 transition-opacity">
                    {ph.caption[locale]}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>

        <div className="border-t border-foreground/[0.12] mx-[18px] md:mx-6 lg:mx-8" />
        <BigQuote label={p('fromChairman')} quote={a('chairmanMotto')} name={a('chairmanName')} role={`${a('chairmanTitle')} · ${a('chairmanOrg')}`} img="/images/team/sasikumar-chairman.png" />

        <Lightbox
          index={open}
          onClose={() => setOpen(null)}
          onStep={(dir) => setOpen((i) => (i === null ? i : (i + dir + sitePhotos.length) % sitePhotos.length))}
          closeLabel={t('closePhoto')}
          prevLabel={t('prevPhoto')}
          nextLabel={t('nextPhoto')}
          locale={locale}
        />
      </PageShell>
    </SoftReveal>
  );
}

// Tab changes should only render the navigation, not the entire gallery.
function ProjectNav({ sections }: { sections: { id: string; label: string; count: number }[] }) {
  const t = useTranslations('ProjectsPage');
  const [active, setActive] = useState('core');
  useEffect(() => {
    // Track layout positions so the reveal transform cannot move the active boundary.
    const targets = document.querySelectorAll<HTMLElement>('main > section[id]');
    let frame = 0;
    const update = () => {
      frame = 0;
      let current = 'core';
      targets.forEach((section) => {
        if (section.offsetTop <= window.scrollY + Math.max(170, window.innerHeight * 0.35)) current = section.id;
      });
      setActive(current);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  // A focused tab may have just scrolled into view before Lenis catches up.
  // Use the document position and leave native anchors intact without Lenis.
  const jump = (event: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    const target = document.getElementById(id);
    if (!target || !window.__lenis || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    event.stopPropagation();
    window.__lenis.scrollTo(target.offsetTop, { offset: -150 });
  };

  return (
    <nav aria-label={t('navLabel')} className={`${GUTTER} sticky top-[84px] md:top-[96px] z-20 pointer-events-none`}>
      <ul className="pointer-events-auto mx-auto w-fit max-w-full flex gap-1 p-1 rounded-full bg-card/85 backdrop-blur-md border border-foreground/10 overflow-x-auto no-scrollbar">
        {sections.map((s) => (
          <li key={s.id} className="shrink-0">
            <a href={`#${s.id}`} onClick={(event) => jump(event, s.id)} aria-current={active === s.id ? 'location' : undefined}
              className="inline-flex items-center gap-1 md:gap-2 h-10 px-2 md:px-4 rounded-full text-xs md:text-sm font-medium hover:bg-muted aria-[current=location]:bg-foreground aria-[current=location]:text-card transition-colors focus-ring" >
              {s.label}
              <sup className="text-[10px] tabular-nums opacity-70">{String(s.count).padStart(2, '0')}</sup>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

// Dotted label, serif title and one line of text over each part
function SectionHead({ label, title, text, note }: { label: string; title: string; text: string; note?: string }) {
  return (
    <div className="mb-10 md:mb-14 grid md:grid-cols-12 gap-x-6 gap-y-5 items-end">
      <div className="md:col-span-7">
        <Rise><Label>{label}</Label></Rise>
        <h2 className={`${SERIF} mt-5 text-[clamp(2.1rem,3.6vw,4rem)] leading-[1.05] rtl:leading-[1.35] text-balance`}>
          <GrowText text={title} />
        </h2>
      </div>
      <Rise delay={0.1} className="md:col-span-5">
        <p className="text-[15px] md:text-[16px] leading-[1.55] font-medium text-foreground/70 max-w-[46ch]">{text}</p>
        {note && <p className="mt-3 text-sm text-muted-foreground">{note}</p>}
      </Rise>
    </div>
  );
}

// A smaller project: picture, category, title and client
function SmallCard({ x }: { x: LocalizedProject }) {
  return (
    <Link href={`/projects/${x.slug}`} className="group block focus-ring rounded-[12px]">
      <div className="relative aspect-[4/3] overflow-clip rounded-[10px] md:rounded-[12px] bg-foreground/10">
        <Drift amount={7}>
          <Image src={x.image} alt="" fill sizes="(min-width: 1024px) 32vw, (min-width: 640px) 48vw, 100vw" className="object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-[1.04]" />
        </Drift>
      </div>
      <div className="mt-4 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <span className="text-[11px] tracking-[0.08em] uppercase font-medium text-foreground/55">{x.category}</span>
          <h3 className="mt-1.5 text-[18px] md:text-[19px] leading-[1.3] font-medium tracking-[-0.01em]">{x.title}</h3>
          {x.client && <p className="mt-1 text-[13px] font-medium text-foreground/60">{x.client}</p>}
        </div>
        <ArrowCircle className="shrink-0 mt-1 bg-foreground text-card transition-colors duration-300 group-hover:bg-accent" />
      </div>
    </Link>
  );
}

// Full-screen view of one project illustration, with previous and next
function Lightbox({
  index, onClose, onStep, closeLabel, prevLabel, nextLabel, locale,
}: { index: number | null; onClose: () => void; onStep: (dir: 1 | -1) => void; closeLabel: string; prevLabel: string; nextLabel: string; locale: Locale }) {
  const t = useTranslations('ProjectsPage');
  const shown = index !== null;
  useEffect(() => {
    if (!shown) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onStep(locale === 'ar' ? -1 : 1);
      if (e.key === 'ArrowLeft') onStep(locale === 'ar' ? 1 : -1);
    };
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [shown, onClose, onStep, locale]);
  const ph = index !== null ? sitePhotos[index] : null;
  const BTN = 'w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors focus-ring';
  return (
    <AnimatePresence>
      {ph && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={ph.caption[locale]}
          className="fixed inset-0 z-[90] bg-[#0f0f0d]/95 flex flex-col"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3, ease: EASE }}
          onClick={onClose}
        >
          <div className="flex justify-end p-4 md:p-6">
            <button type="button" onClick={onClose} aria-label={closeLabel} className={BTN}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
            </button>
          </div>
          <div className="relative flex-1 mx-4 md:mx-20" onClick={(e) => e.stopPropagation()}>
            <Image key={ph.src} src={ph.src} alt={ph.caption[locale]} fill sizes="100vw" className="object-contain" />
          </div>
          <div className="flex items-center justify-between gap-4 p-4 md:p-6" onClick={(e) => e.stopPropagation()}>
            <button type="button" onClick={() => onStep(-1)} aria-label={prevLabel} className={BTN}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="rtl:rotate-180"><path d="M10 3L5 8l5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
            <p className="text-center text-[14px] font-medium text-white/85">{ph.caption[locale]} · {t('illustration')}</p>
            <button type="button" onClick={() => onStep(1)} aria-label={nextLabel} className={BTN}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="rtl:rotate-180"><path d="M6 3l5 5-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// The largest contract, wide, with its title and value over the picture
function Featured({ x, badge, valueLabel, cta }: { x: LocalizedProject; badge: string; valueLabel: string; cta: string }) {
  return (
    <Rise>
      <Link href={`/projects/${x.slug}`} className="group relative block overflow-clip rounded-[16px] md:rounded-[22px] aspect-[4/5] sm:aspect-[16/10] lg:aspect-[21/9] bg-foreground text-card focus-ring">
        <Drift amount={8}>
          <Image src={x.image} alt="" fill sizes="100vw" className="object-cover transition-transform duration-[1.4s] ease-out group-hover:scale-[1.03]" />
        </Drift>
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-black/10" aria-hidden="true" />
        <span className="absolute top-5 start-5 md:top-7 md:start-7 inline-flex items-center gap-2 h-8 px-3 rounded-full bg-black/35 backdrop-blur-md border border-white/15 text-[12px] font-medium">
          <span className="w-[5px] h-[5px] rounded-full bg-accent" aria-hidden="true" />
          {badge}
        </span>
        <div className="absolute inset-x-5 bottom-5 md:inset-x-9 md:bottom-9 flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <div className="max-w-[720px]">
            <Label light>{x.category}</Label>
            <h2 className={`${SERIF} mt-4 text-[30px] sm:text-[40px] lg:text-[54px] leading-[1.04] tracking-[-0.02em]`}>{x.title}</h2>
            <p className="mt-3 text-[14px] md:text-[15px] font-medium text-card/75">{[x.client, x.location].filter(Boolean).join(' · ')}</p>
          </div>
          <div className="flex items-end gap-5 shrink-0">
            {x.contractValue && (
              <div className="text-start md:text-end">
                <span className="block text-[11px] tracking-[0.12em] uppercase font-medium text-card/60">{valueLabel}</span>
                <span className={`${SERIF} block mt-1 text-[30px] md:text-[40px] leading-none`} dir="ltr">{x.contractValue}</span>
              </div>
            )}
            <span className="inline-flex items-center gap-3 h-11 ps-5 pe-1.5 rounded-full bg-card text-foreground text-[14px] font-medium">
              {cta}
              <ArrowCircle className="bg-accent text-white transition-transform duration-500 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
            </span>
          </div>
        </div>
      </Link>
    </Rise>
  );
}

// One project: the picture (wide or tall), then its number, title, client
// and value on a hairline
function Card({ x, n, tall, valueLabel }: { x: LocalizedProject; n: number; tall: boolean; valueLabel: string }) {
  // Reserve the full card height while the image is still far off screen.
  const frame = useRef<HTMLDivElement>(null);
  const near = useInView(frame, { once: true, margin: '1100px 0px' });
  const image = (
    <Image
      src={x.image}
      alt=""
      fill
      sizes={tall ? '(min-width: 768px) 40vw, 100vw' : '(min-width: 768px) 58vw, 100vw'}
      className="object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-[1.03]"
    />
  );
  return (
    <Link href={`/projects/${x.slug}`} className="group block focus-ring rounded-[14px]">
      <div ref={frame} className={`relative overflow-clip rounded-[12px] md:rounded-[16px] bg-muted ${tall ? 'aspect-[4/5]' : 'aspect-[3/2]'}`}>
        {near ? <Drift>{image}</Drift> : <noscript>{image}</noscript>}
        <span className="absolute top-4 start-4 inline-flex items-center gap-2 h-7 px-2.5 rounded-full bg-black/35 backdrop-blur-md border border-white/15 text-[11px] font-medium text-card">
          <span className="w-[5px] h-[5px] rounded-full bg-accent" aria-hidden="true" />
          {x.category}
        </span>
      </div>
      <div className="mt-5 pt-4 border-t border-foreground/15 grid grid-cols-[auto_1fr_auto] gap-x-4 md:gap-x-6 items-start">
        <span className="font-mono text-[12px] tabular-nums text-foreground/50 pt-1.5" dir="ltr">{String(n).padStart(2, '0')}</span>
        <div className="min-w-0">
          <h3 className={`${SERIF} text-[22px] md:text-[28px] leading-[1.12] tracking-[-0.01em] transition-colors group-hover:text-foreground/75`}>{x.title}</h3>
          <p className="mt-2 text-[13px] md:text-[14px] font-medium text-foreground/60">{[x.client, x.location].filter(Boolean).join(' · ')}</p>
        </div>
        <div className="flex flex-col items-end gap-3 pt-1">
          {x.contractValue && (
            <span className="text-end">
              <span className="sr-only">{valueLabel}: </span>
              <span className="text-[13px] md:text-[14px] font-semibold whitespace-nowrap" dir="ltr">{x.contractValue}</span>
            </span>
          )}
          <ArrowCircle className="bg-foreground text-card transition-colors duration-300 group-hover:bg-accent" />
        </div>
      </div>
    </Link>
  );
}
