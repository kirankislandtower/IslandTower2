'use client';

import SoftForm from '@/components/page/SoftForm';
import { DisplayTitle } from '@/components/page/Editorial';
import editorial from '@/components/page/editorial.module.css';


import { m as motion } from 'framer-motion';
import { FRAME as GUTTER, useReducedMotion } from '@/components/era/kit';

import Image from 'next/image';
import { useId, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Label, Rise, SERIF, SoftReveal } from '@/components/home/ui';
import { PageShell } from '@/components/page/kit';
import ApprovalLedger from '@/components/page/ApprovalLedger';
import FilmStrip from '@/components/page/FilmStrip';
import ScatterHero from '@/components/page/ScatterHero';
import { Link } from '@/i18n/navigation';
import Story from './Story';
import PipeBackdrop from './PipeBackdrop';
import ProjectRail from './ProjectRail';

const DARK = 'relative before:absolute before:inset-0 before:-z-20 before:bg-foreground text-card';
const SECTION = `${GUTTER} py-20 md:py-28 lg:py-[8vw]`;
const LIGHT_SECTION = `${SECTION} bg-card`;
const SPLIT = 'grid items-center gap-10 lg:grid-cols-2 lg:gap-[7vw]';
const TITLE = `${SERIF} text-[clamp(2.6rem,5vw,6rem)] leading-[1.02] rtl:leading-tight text-balance`;
const BODY = 'text-base md:text-lg leading-relaxed text-foreground/75 max-w-[52ch]';

const valueSymbols = [
  'M12 2 3 6v6q0 6 9 10 9-4 9-10V6Z M8 12l3 3 5-6',
  'M5 9a7 7 0 1 0 14 0 7 7 0 1 0-14 0 M8 15l-1 7 5-3 5 3-1-7 M9 9l2 2 4-4',
  'M12 2 2 7l10 5 10-5Z M2 12l10 5 10-5 M2 17l10 5 10-5',
  'M4 18C0 5 14 7 21 2c1 14-5 22-17 16ZM2 22l13-12',
  'M10 13a5 5 0 0 0 7 0l4-4a5 5 0 0 0-7-7l-2 2 M14 11a5 5 0 0 0-7 0l-4 4a5 5 0 0 0 7 7l2-2',
  'M3 16a9 9 0 0 1 6-9m6 0a9 9 0 0 1 6 9M9 12V5h6v7M2 16h20v4H2Z',
];

const FOUNDED_YEAR = 2003;

const STRIP = [
  { src: '/images/project-illustrations/difc-trial-pit-excavation.webp', key: 'strip1' },
  { src: '/images/project-illustrations/rebar-formwork-crew.webp', key: 'strip2', wide: true },
  { src: '/images/project-illustrations/jvt-tank-installation.webp', key: 'strip3' },
  { src: '/images/project-illustrations/rta-shindagha-valve-chamber.webp', key: 'strip4', wide: true },
  { src: '/images/project-illustrations/large-diameter-pipe-install.webp', key: 'strip5' },
  { src: '/images/project-illustrations/weld-inspection-tecom.webp', key: 'strip6', wide: true },
] as const;

export default function AboutContent() {
  const t = useTranslations('AboutPage');
  const p = useTranslations('Pages');
  const locale = useLocale();
  const reduce = useReducedMotion();
  // the director's biography; while it is open, a letterhead sheet rises behind his letter
  const [bioOpen, setBioOpen] = useState(false);
  const directorReveal = {
    initial: reduce ? false as const : { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.35 },
    transition: { delay: reduce ? 0 : 0.08, duration: reduce ? 0 : 0.8, ease: 'easeInOut' as const },
  };
  const years = new Date().getFullYear() - FOUNDED_YEAR;

  const stats = [
    { value: `${years}+`, label: t('stat1') },
    { value: '200+', label: t('stat2') },
    { value: '2', label: t('stat3') },
    { value: '3 ISO', label: t('stat4') },
  ];
  const values = [1, 2, 3, 4, 5, 6].map((n) => ({ title: t(`value${n}Title`), desc: t(`value${n}Desc`) }));
  const milestones = [1, 2, 3, 4, 5, 6].map((n) => ({ year: t(`milestone${n}Year`), label: t(`milestone${n}Label`), text: t(`milestone${n}Text`) }));
  // The chairman's letter, split into an opening line and the rest
  const sentences = t('chairmanQuote').split(/(?<=[.!?؟])\s+/);
  const letter = [sentences[0], sentences.slice(1, 3).join(' '), sentences.slice(3).join(' ')].filter(Boolean);

  const approvals = [
    [t('rtaCode'), t('rtaDesc')],
    ['ISO 9001', t('iso9001Desc')],
    ['ISO 14001', t('iso14001Desc')],
    ['ISO 45001', t('iso45001Desc')],
  ];
  const commitments = (['quality-system', 'hse', 'sustainability', 'technology'] as const).map((id, i) => {
    const key = ['quality', 'hse', 'sustainability', 'technology'][i];
    return { id, title: t(`${key}Title`), desc: t(`${key}Desc`) };
  });
  return (
    <PageShell>
      <ScatterHero
        label={t('eyebrow')}
        title={t('heroBig')}
        line={t('heroLine')}
        linkLabel={t('heroScroll')}
        linkHref="#story"
        image="/images/about-banner-interchange.jpg"
        imagePosition="center 78%"
      />

      <div className="relative isolate">
      <PipeBackdrop />
      <section id="story" aria-labelledby="story-title" data-reveal="off" className={`${DARK} pb-12 [overflow-x:clip]`}>
        <Story founded={FOUNDED_YEAR} />

        <div className={`${GUTTER} mt-12 md:mt-16 grid grid-cols-2 lg:grid-cols-[1fr_46%_1fr] items-center gap-x-6 gap-y-10`}>
          <div data-valve aria-hidden="true" className="col-span-2 lg:col-span-1 lg:col-start-2 lg:row-start-1 lg:row-span-2 aspect-square" />
          {stats.map((s, i) => (
            <Rise key={s.label} delay={i * 0.05} className="border-t border-card/30 pt-5">
              <span className={`${SERIF} block text-[clamp(2.5rem,5vw,6rem)] leading-none rtl:text-right`} dir="ltr">{s.value}</span>
              <p className="mt-3 text-sm md:text-base text-card/80">{s.label}</p>
            </Rise>
          ))}
        </div>

        <div className="motion-reduce:mt-14">
          <FilmStrip dir={locale === 'ar' ? 'rtl' : 'ltr'} frames={STRIP.map((f) => ({ src: f.src, caption: t(f.key), wide: 'wide' in f }))} />
        </div>
      </section>

      <SoftReveal>
        <section className={`${LIGHT_SECTION} ${SPLIT} relative isolate overflow-clip`}>
          <SoftForm variant="arc" side="right" ground="card" />
          <Rise>
            <Label>{t('buildLabel')}</Label>
            <h2 className={`${TITLE} mt-5 first-letter:uppercase`}><DisplayTitle text={t('buildTitle').replace('|', ' ')} phrase="every link"/></h2>
            <p className={`${BODY} mt-5`}>{t('buildText')}</p>
            <ul className="mt-9 border-b border-foreground/20">
              {[1, 2, 3, 4, 6].map(n => (
                <li key={n}>
                  <Link href={n === 4 ? '/services#mep' : '/services#district-cooling'}
                    className="group flex justify-between gap-4 items-center py-4 border-t border-foreground/20 text-lg md:text-xl font-medium hover:text-accent motion-safe:hover:ps-3 focus-ring transition-all">
                    {t(`disc${n}`)}
                    <span aria-hidden="true" className="rtl:-scale-x-100 motion-safe:transition-transform group-hover:-translate-y-1">↗</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Rise>
          <Rise className={`${editorial.expand} relative aspect-[5/4] lg:aspect-[5/6] overflow-hidden`}>
            <Image src="/images/about/cooling-plant.webp" alt="" fill sizes="(min-width:1024px) 44vw, 92vw" className="object-cover" />
          </Rise>
        </section>

        <section className={`${SECTION} ${DARK}`}>
          <div className={SPLIT}>
            <Rise className="lg:order-last">
              <Label light>{t('valuesEyebrow')}</Label>
              <h2 className={`${TITLE} mt-5`}>{t('valuesHeadline')}</h2>
              <dl className="mt-9 grid sm:grid-cols-2 gap-x-7 gap-y-6 md:gap-y-8">
                {values.map((v, i) => (
                  <Rise key={v.title} delay={(i % 2) * 0.08} className="border-t border-card/25 pt-4">
                    <dt className={`${SERIF} flex items-center gap-3 text-[clamp(1.5rem,2vw,2.25rem)] leading-tight`}>
                      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6 shrink-0 text-card/80" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                        <path d={valueSymbols[i]} />
                      </svg>
                      {v.title}
                    </dt>
                    <dd className="mt-2 text-card/75 text-[15px] leading-relaxed max-w-[44ch]">{v.desc}</dd>
                  </Rise>
                ))}
              </dl>
            </Rise>
            <Rise className="relative aspect-square overflow-hidden rounded-xl max-lg:order-first max-lg:mx-auto w-full max-lg:max-w-[500px]">
              <Image src="/images/about/site-team.webp" alt="" fill sizes="(min-width:1024px) 44vw, 92vw" className="object-cover" />
              {/* Match the hard hats in the square photo, independent of page direction. */}
              {['left-[43.6%] top-[27%] rotate-[16deg]', 'left-[67.23%] top-[31.45%] -rotate-[9deg]'].map((position) => (
                <Image
                  key={position}
                  src="/images/logo/island-tower-logo-dark.png"
                  alt=""
                  width={267}
                  height={39}
                  unoptimized
                  className={`pointer-events-none absolute h-auto w-[8.5%] -translate-x-1/2 -translate-y-1/2 opacity-90 mix-blend-multiply ${position}`}
                />
              ))}
            </Rise>
          </div>
        </section>

        <section className={`${LIGHT_SECTION} grid lg:grid-cols-[0.9fr_1fr] gap-12 lg:gap-[8vw] items-start`}>
          <div className="[@media(min-width:1024px)_and_(min-height:850px)]:sticky lg:top-28">
            <Label>{t('timelineEyebrow')}</Label>
            <h2 className={`${TITLE} mt-5`}>{t('timelineHeadline')}</h2>
            <p className={`${BODY} mt-5`}>{t('subtitle')}</p>
            <Rise className="relative mt-8 aspect-[16/9] max-h-[42svh] overflow-hidden ">
              <Image src="/images/about/flushing-network.webp" alt={t('journeyImageAlt')} fill sizes="(min-width:1024px) 42vw, 92vw" className="object-cover" />
            </Rise>
          </div>
          <ol className="ms-1">
            {milestones.map((m, i) => (
              <li key={m.label} className={`${editorial.milestone} relative ps-6 md:ps-10 pb-14 last:pb-0 border-s border-foreground/20 last:border-transparent`}>
                <span aria-hidden="true" className="absolute -start-[5px] top-2 size-[9px] rounded-full bg-accent ring-4 ring-card" />
                <Rise className="grid sm:grid-cols-[7rem_1fr] gap-2 md:gap-6">
                  <span className={`${SERIF} text-[38px] lg:text-[44px] leading-none rtl:text-right`} dir="ltr">{m.year}</span>
                  <div>
                    <h3 className="type-card-title">{m.label}</h3>
                    <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{m.text}</p>
                    {i === 2 && <div className="relative mt-4 aspect-[5/2] overflow-hidden rounded-xl">
                      <Image src="/images/scenes/kuwait.webp" alt={m.label} fill sizes="(min-width:1024px) 32vw, 90vw" className="object-cover" />
                    </div>}
                  </div>
                </Rise>
              </li>
            ))}
          </ol>
        </section>

        <ProjectRail />

        <section className={`${LIGHT_SECTION} relative isolate overflow-clip`}>
          <SoftForm variant="sweep" side="left" ground="card" />
          <div className="grid items-center gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-[7vw]">
            <motion.div
              {...directorReveal}
              className="lg:self-start"
            >
              <figure className="mx-auto max-w-[540px]">
                <div className="relative aspect-square rounded-xl overflow-hidden bg-[radial-gradient(ellipse_at_center,#555650,#151613_75%)]">
                  <Image src="/images/team/sasikumar-chairman-bw.png" alt={t('chairmanName')} fill sizes="(min-width:1024px) 38vw, 90vw" className="object-contain object-bottom" />
                </div>
                <figcaption className="mt-5 ps-4 border-s-2 border-accent">
                  <p className="text-xl font-medium">{t('chairmanName')}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{t('chairmanTitle')} · {t('chairmanOrg')}</p>
                  <Biography label={t('bioLabel')} text={t('chairmanBio')} open={bioOpen} onToggle={() => setBioOpen((v) => !v)} />
                </figcaption>
              </figure>
            </motion.div>
            <motion.div
              {...directorReveal}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ ...directorReveal.transition, delay: reduce ? 0 : 0.25, duration: reduce ? 0 : 0.85 }}
              className="relative isolate"
            >
              <LetterSheet open={bioOpen} />
              <Label>{p('fromChairman')}</Label>
              <h2 className={`${TITLE} mt-6 max-w-[16ch]`}><span className="text-accent">&ldquo;</span>{t('chairmanMotto')}<span className="text-accent">&rdquo;</span></h2>
              <blockquote className="mt-7 space-y-4 text-foreground/75 leading-relaxed max-w-[60ch]">
                {letter.map((para, i) => <p key={i} className={i === 0 ? 'text-xl leading-snug text-foreground' : ''}>{para}</p>)}
              </blockquote>
            </motion.div>
          </div>
          <div className="mt-16 md:mt-24 grid md:grid-cols-2 bg-muted rounded-xl p-7 md:p-[4vw] gap-9 md:gap-[6vw]">
            {['vision', 'mission'].map(k => (
              <Rise key={k} className="last:border-t last:border-foreground/20 last:pt-8 md:last:border-t-0 md:last:pt-0 md:last:border-s md:last:ps-[5vw]">
                <h3><Label>{t(`${k}Title`)}</Label></h3>
                <p className={`${SERIF} mt-5 text-[clamp(1.5rem,2.1vw,2.4rem)] leading-[1.24] rtl:leading-relaxed text-pretty`}>{t(`${k}Text`)}</p>
              </Rise>
            ))}
          </div>
        </section>

        <section id="quality" className={`${SECTION} ${SPLIT} ${DARK}`}>
          <Rise>
            <Label light>{t('approvalsEyebrow')}</Label>
            <h2 className={`${TITLE} mt-5`}>{t('approvalsHeadline')}</h2>
            <dl className="mt-10 border-b border-card/20">
              {approvals.map(([code, desc], i) => (
                <div key={code} className="border-t border-card/20 py-5 grid sm:grid-cols-[2fr_3fr] gap-2 sm:gap-6 items-baseline">
                  <dt className={`${SERIF} flex items-center gap-3 text-2xl lg:text-3xl`}><span aria-hidden="true" className="grid place-items-center rounded-full border border-card/40 size-7 shrink-0 font-sans text-sm">✓</span><bdi dir={i ? 'ltr' : 'auto'}>{code}</bdi></dt>
                  <dd className="text-card/75 leading-relaxed">{desc}</dd>
                </div>
              ))}
            </dl>
          </Rise>
          <Rise className={`${editorial.expand} relative aspect-[5/4] lg:aspect-[5/6] overflow-hidden`}>
            <Image src="/images/about/commissioning.webp" alt="" fill sizes="(min-width:1024px) 44vw, 92vw" className="object-cover" />
          </Rise>
        </section>
        <section className={LIGHT_SECTION}>
          <h2 className={`${TITLE} mb-10`}>{t('commitmentsTitle')}</h2>
          <ApprovalLedger approvals={[]} commitments={commitments} />
        </section>
      </SoftReveal>
      </div>
    </PageShell>
  );
}

// The director's biography opens slowly: the panel eases open, then the text
// fades and rises into place. Closing reverses it. Reduced motion: instant.
function Biography({ label, text, open, onToggle }: { label: string; text: string; open: boolean; onToggle: () => void }) {
  const id = useId();
  return (
    <div className="mt-3 text-sm text-muted-foreground leading-relaxed">
      <button type="button" aria-expanded={open} aria-controls={id} onClick={onToggle}
        className="group inline-flex items-center gap-2 w-fit focus-ring py-2 font-medium text-foreground hover:text-accent">
        <svg aria-hidden="true" viewBox="0 0 10 10" className={`w-2.5 h-2.5 fill-current motion-safe:transition-transform motion-safe:duration-700 ease-[cubic-bezier(.22,1,.36,1)] rtl:-scale-x-100 ${open ? 'rotate-90' : ''}`}><path d="M2 0.5 9 5 2 9.5z" /></svg>
        {label}
      </button>
      <div id={id} role="region" aria-hidden={!open}
        className={`grid motion-safe:transition-[grid-template-rows] motion-safe:duration-[1100ms] ease-[cubic-bezier(.22,1,.36,1)] ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
        <div className="overflow-hidden">
          <p className={`pt-2 motion-safe:transition-[opacity,transform] ease-[cubic-bezier(.22,1,.36,1)] ${open ? 'opacity-100 translate-y-0 motion-safe:duration-[1000ms] motion-safe:delay-200' : 'opacity-0 -translate-y-3 motion-safe:duration-500'}`}>{text}</p>
        </div>
      </div>
    </div>
  );
}

// The tower from the company letterhead, laid faintly behind the director's
// letter like a watermark. It rises slowly into view while the biography is
// open and fades away when it closes.
function LetterSheet({ open }: { open: boolean }) {
  return (
    <div aria-hidden="true"
      className={`pointer-events-none absolute -z-10 top-1/2 end-0 md:end-[4%] w-[min(62vw,420px)] aspect-[770/925] bg-[url('/images/logo/island-tower-mark.webp')] bg-contain bg-no-repeat bg-center motion-safe:transition-[opacity,transform] ease-[cubic-bezier(.22,1,.36,1)] ${open ? 'opacity-[.045] -translate-y-1/2 motion-safe:duration-[1600ms]' : 'opacity-0 -translate-y-[44%] motion-safe:duration-700'}`} />
  );
}
