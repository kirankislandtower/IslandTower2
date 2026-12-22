'use client';

import { m as motion } from 'framer-motion';
import { FRAME as GUTTER, useReducedMotion } from '@/components/era/kit';

import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';
import { Label, Rise, SERIF, SoftReveal } from '@/components/home/ui';
import { PageShell } from '@/components/page/kit';
import FocusText from '@/components/page/FocusText';
import ReadText from '@/components/page/ReadText';
import ApprovalLedger from '@/components/page/ApprovalLedger';
import FilmStrip from '@/components/page/FilmStrip';
import ScatterHero from '@/components/page/ScatterHero';
import { Link } from '@/i18n/navigation';
import ProjectRail from './ProjectRail';

const SECTION = `${GUTTER} py-20 md:py-28 lg:py-[8vw]`;
const SPLIT = 'grid items-center gap-10 lg:grid-cols-2 lg:gap-[7vw]';
const TITLE = `${SERIF} text-[clamp(2.6rem,5vw,6rem)] leading-[1.02] rtl:leading-tight text-balance`;
const BODY = 'text-base md:text-lg leading-relaxed text-foreground/75 max-w-[52ch]';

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
  const directorReveal = {
    initial: reduce ? false as const : { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.35 },
    transition: { delay: reduce ? 0 : 0.65, duration: reduce ? 0 : 1.2, ease: 'easeInOut' as const },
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

      {/* Story on dark ground */}
      <section id="story" data-reveal="off" className="bg-foreground text-card pt-28 md:pt-44 pb-28 md:pb-44 [overflow-x:clip] scroll-mt-0">
        <div className={`${GUTTER} grid md:grid-cols-2 gap-10`}>
          {/* The founding year, carrying the left half */}
          <div className="flex flex-col">
            <Rise><Label light>{t('storyEyebrow')}</Label></Rise>
            <Rise delay={0.06}>
              <span className={`${SERIF} block mt-8 md:mt-10 text-[96px] md:text-[160px] lg:text-[200px] leading-[0.85] tracking-[-0.04em] text-card`} dir="ltr">
                2003
              </span>
            </Rise>
            <Rise delay={0.1}>
              <p className="mt-6 text-[15px] leading-[1.55] font-medium text-card/70 max-w-[38ch]">
                <span className="text-card">{t('milestone1Label')}.</span> {t('milestone1Text')}
              </p>
            </Rise>
            <Rise delay={0.14} className="mt-8 flex flex-wrap gap-2">
              {[t('rtaCode'), 'ISO 9001 · 14001 · 45001', `${years}+ ${t('stat1')}`].map((c) => (
                <span key={c} className="inline-flex items-center gap-2 h-8 px-3.5 rounded-full border border-card/20 text-[12px] font-medium text-card/85">
                  <span className="w-[5px] h-[5px] rounded-full bg-accent" aria-hidden="true" />
                  {c}
                </span>
              ))}
            </Rise>
          </div>
          <div className="flex flex-col gap-6 max-w-[560px]">
            <FocusText as="h2" text={t('storyHeadline')} className={`${SERIF} text-[28px] md:text-[34px] leading-[1.2]`} />
            <ReadText text={t('storyP1')} className="text-[16px] md:text-[18px] leading-[1.6] font-medium text-card" />
            <ReadText text={t('storyP2')} className="text-[16px] md:text-[18px] leading-[1.6] font-medium text-card" />
          </div>
        </div>

        <div className="mt-8 md:mt-12">
          <FilmStrip dir={locale === 'ar' ? 'rtl' : 'ltr'} frames={STRIP.map((f) => ({ src: f.src, caption: t(f.key), wide: 'wide' in f }))} />
        </div>

        {/* Figures in ruled rows */}
        <div className={`${GUTTER} mt-24 md:mt-32`}>
          {stats.map((s, i) => (
            <Rise key={s.label} delay={i * 0.05}>
              <div className="grid grid-cols-[1fr_auto] md:grid-cols-2 items-center gap-6 border-t border-card/15 py-6 md:py-7">
                <Label light>{s.label}</Label>
                <span className={`${SERIF} text-[40px] md:text-[56px] leading-none`} dir="ltr">{s.value}</span>
              </div>
            </Rise>
          ))}
          <div className="border-t border-card/15" />
        </div>
      </section>

      <SoftReveal>
        <section className={`${SECTION} ${SPLIT}`}>
          <Rise>
            <Label>{t('buildLabel')}</Label>
            <h2 className={`${TITLE} mt-5 first-letter:uppercase`}>{t('buildTitle').replace('|', ' ')}</h2>
            <p className={`${BODY} mt-5`}>{t('buildText')}</p>
            <ul className="mt-9 border-b border-foreground/20">
              {[1, 2, 3, 4, 6].map(n => (
                <li key={n}>
                  <Link href={n === 4 ? '/services#mep' : '/services#district-cooling'}
                    className="group flex justify-between gap-4 items-center py-4 border-t border-foreground/20 text-lg md:text-xl font-medium hover:text-accent focus-ring transition-colors">
                    {t(`disc${n}`)}
                    <span aria-hidden="true" className="rtl:-scale-x-100 motion-safe:transition-transform group-hover:-translate-y-1">↗</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Rise>
          <Rise className="relative aspect-[5/4] lg:aspect-[5/6] overflow-hidden rounded-xl rounded-ss-[42%]">
            <Image src="/images/about/cooling-plant.webp" alt="" fill sizes="(min-width:1024px) 44vw, 92vw" className="object-cover" />
          </Rise>
        </section>

        <section className={`${SECTION} bg-foreground text-card`}>
          <div className={SPLIT}>
            <Rise className="lg:order-last">
              <Label light>{t('valuesEyebrow')}</Label>
              <h2 className={`${TITLE} mt-5`}>{t('valuesHeadline')}</h2>
              <dl className="mt-10 grid sm:grid-cols-2 gap-x-8 gap-y-7 md:gap-y-10">
                {values.map((v, i) => (
                  <Rise key={v.title} delay={(i % 2) * 0.08} className="border-t border-card/25 pt-4">
                    <dt className={`${SERIF} text-3xl`}>{v.title}</dt>
                    <dd className="mt-2 text-card/75 text-[15px] leading-relaxed max-w-[44ch]">{v.desc}</dd>
                  </Rise>
                ))}
              </dl>
            </Rise>
            <Rise className="relative aspect-square overflow-hidden rounded-xl rounded-ee-[35%]">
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

        <section className={`${SECTION} grid lg:grid-cols-[0.9fr_1fr] gap-12 lg:gap-[8vw] items-start`}>
          <div className="[@media(min-width:1024px)_and_(min-height:850px)]:sticky lg:top-28">
            <Label>{t('timelineEyebrow')}</Label>
            <h2 className={`${TITLE} mt-5`}>{t('timelineHeadline')}</h2>
            <p className={`${BODY} mt-5`}>{t('subtitle')}</p>
            <Rise className="relative mt-8 aspect-[16/9] max-h-[42svh] overflow-hidden rounded-xl rounded-se-[7rem]">
              <Image src="/images/about/flushing-network.webp" alt={t('journeyImageAlt')} fill sizes="(min-width:1024px) 42vw, 92vw" className="object-cover" />
            </Rise>
          </div>
          <ol className="ms-1">
            {milestones.map((m, i) => (
              <li key={m.label} className="relative ps-6 md:ps-10 pb-9 last:pb-0 border-s border-foreground/20 last:border-transparent">
                <span aria-hidden="true" className="absolute -start-[5px] top-2 size-[9px] rounded-full bg-accent ring-4 ring-card" />
                <Rise className="grid sm:grid-cols-[7rem_1fr] gap-2 md:gap-6">
                  <span className={`${SERIF} text-[38px] lg:text-[44px] leading-none rtl:text-right`} dir="ltr">{m.year}</span>
                  <div>
                    <h3 className="text-xl font-medium">{m.label}</h3>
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

        <section className={SECTION}>
          <div className="grid items-center gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-[7vw]">
            <motion.div
              {...directorReveal}
              className="order-last lg:order-first"
            >
              <figure className="mx-auto max-w-[540px]">
                <div className="relative aspect-[5/6] rounded-t-full overflow-hidden bg-[radial-gradient(ellipse_at_center,#555650,#151613_75%)]">
                  <Image src="/images/team/sasikumar-chairman-bw.png" alt={t('chairmanName')} fill sizes="(min-width:1024px) 38vw, 90vw" className="object-contain object-bottom pt-6" />
                </div>
                <figcaption className="mt-5">
                  <p className="text-xl font-medium">{t('chairmanName')}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{t('chairmanTitle')} · {t('chairmanOrg')}</p>
                  <details className="mt-3 text-sm text-muted-foreground leading-relaxed">
                    <summary className="cursor-pointer w-fit focus-ring">{t('bioLabel')}</summary>
                    <p className="pt-2">{t('chairmanBio')}</p>
                  </details>
                </figcaption>
              </figure>
            </motion.div>
            <motion.div
              {...directorReveal}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ ...directorReveal.transition, delay: reduce ? 0 : 1.8, duration: reduce ? 0 : 1.4 }}
            >
              <Label>{p('fromChairman')}</Label>
              <h2 className={`${TITLE} mt-6 max-w-[16ch]`}>&ldquo;{t('chairmanMotto')}&rdquo;</h2>
              <blockquote className="mt-7 space-y-4 text-foreground/75 leading-relaxed max-w-[60ch]">
                {letter.map((para, i) => <p key={i} className={i === 0 ? 'text-xl leading-snug text-foreground' : ''}>{para}</p>)}
              </blockquote>
            </motion.div>
          </div>
          <div className="mt-16 md:mt-24 grid md:grid-cols-2 gap-10 md:gap-[7vw]">
            {['vision', 'mission'].map(k => (
              <Rise key={k} className="border-t border-foreground/25 pt-6">
                <h3><Label>{t(`${k}Title`)}</Label></h3>
                <p className={`${SERIF} mt-5 text-[clamp(1.5rem,2.1vw,2.4rem)] leading-[1.24] rtl:leading-relaxed text-pretty`}>{t(`${k}Text`)}</p>
              </Rise>
            ))}
          </div>
        </section>

        <section id="quality" className={`${SECTION} ${SPLIT} bg-foreground text-card`}>
          <Rise>
            <Label light>{t('approvalsEyebrow')}</Label>
            <h2 className={`${TITLE} mt-5`}>{t('approvalsHeadline')}</h2>
            <dl className="mt-10">
              {approvals.map(([code, desc], i) => (
                <div key={code} className="border-t border-card/20 py-5 grid sm:grid-cols-[2fr_3fr] gap-2 sm:gap-6 items-baseline">
                  <dt className={`${SERIF} text-2xl lg:text-3xl`}><bdi dir={i ? 'ltr' : 'auto'}>{code}</bdi></dt>
                  <dd className="text-card/75 leading-relaxed">{desc}</dd>
                </div>
              ))}
            </dl>
          </Rise>
          <Rise className="relative aspect-[5/4] lg:aspect-[5/6] overflow-hidden rounded-xl rounded-es-[35%]">
            <Image src="/images/about/commissioning.webp" alt="" fill sizes="(min-width:1024px) 44vw, 92vw" className="object-cover" />
          </Rise>
        </section>
        <section className={SECTION}>
          <h2 className={`${TITLE} mb-10`}>{t('commitmentsTitle')}</h2>
          <ApprovalLedger approvals={[]} commitments={commitments} />
        </section>
      </SoftReveal>
    </PageShell>
  );
}
