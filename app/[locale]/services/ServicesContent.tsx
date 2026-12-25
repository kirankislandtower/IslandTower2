'use client';

import { DisciplineLinks } from '@/components/page/Editorial';


import { FRAME as GUTTER } from '@/components/era/kit';
import Part from '@/components/engineering/Part';

import Image from 'next/image';
import { useRef } from 'react';
import { useInView, useReducedMotion } from 'framer-motion';
import { useLocale, useTranslations } from 'next-intl';
import { Drift, Label, Pill, Rise } from '@/components/home/ui';
import { LetsTalk, PageShell, StoryCard, useQuote } from '@/components/page/kit';
import ScatterHero from '@/components/page/ScatterHero';
import GrowText, { LIGHT } from '@/components/page/GrowText';
import ServiceIndex from '@/components/page/ServiceIndex';
import DistrictStory from '@/components/page/DistrictStory';
import { projects as allProjects, localizeProject, type Locale } from '@/lib/projects';

// Services, district cooling first and MEP behind it:
// the banner (the headline in three lines over a plant-room photograph),
// one plain statement set large, district cooling as a numbered index with
// a framed photograph beside it after a scroll-told drawing of the network, MEP as
// paired photographs on dark ground, infrastructure (the civil works under
// the road) as a second index, our own equipment carrying its figures, the
// recent work, and the form.
const RELATED_SLUGS = [
  'jumeirah-village-triangle-district-cooling-phase-3',
  'saadiyat-chilled-water-flushing',
];

function WeldingClip({ poster }: { poster: string }) {
  const frame = useRef<HTMLDivElement>(null);
  const visible = useInView(frame);
  const reduce = useReducedMotion();

  return (
    <div ref={frame} className="absolute inset-0">
      <Image src={poster} alt="" fill sizes="(min-width: 768px) 52vw, 100vw" className="object-cover" />
      {visible && !reduce && (
        <video aria-hidden="true" src="/videos/pipe-welding.mp4" muted autoPlay playsInline loop className="absolute inset-0 w-full h-full object-cover" />
      )}
    </div>
  );
}

function QuoteButton({ label }: { label: string }) {
  const open = useQuote();
  return <Pill onClick={open} variant="accent">{label}</Pill>;
}

// A section heading in the light serif: label, then the line building in
function Heading({ label, title, light = false }: { label: string; title: string; light?: boolean }) {
  return (
    <div>
      <Rise><Label light={light}>{label}</Label></Rise>
      <h2 className={`${LIGHT} mt-5 text-[38px] sm:text-[48px] lg:text-[clamp(48px,4.2vw,68px)] leading-[1] max-w-[16ch] ${light ? 'text-card' : ''}`}>
        <GrowText text={title} />
      </h2>
    </div>
  );
}

export default function ServicesContent({ children }: { children: React.ReactNode }) {
  const t = useTranslations('ServicesPage');
  const p = useTranslations('Pages');
  const pd = useTranslations('ProjectDetail');
  const locale = useLocale() as Locale;

  const dc = [
    { title: t('s1Title'), desc: t('s1Desc'), img: '/images/scenes/pipe-joint-sealing.webp' },
    { title: t('dc2Title'), desc: t('dc2Desc'), img: '/images/scenes/flushing.webp' },
    { title: t('dc3Title'), desc: t('dc3Desc'), img: '/images/scenes/connection.webp' },
    { title: t('dc5Title'), desc: t('dc5Desc'), img: '/images/scenes/plant.webp' },
    { title: t('dc6Title'), desc: t('dc6Desc'), img: '/images/project-illustrations/weld-inspection-tecom.webp' },
  ];
  // Infrastructure: the civil works under the road (from the Infrastructure page)
  const infra = [
    { title: t('dc4Title'), desc: t('dc4Desc'), img: '/images/project-illustrations/shindagha-pipe-trench-shoring.webp' },
    { title: t('infra2'), img: '/images/project-illustrations/rta-shindagha-valve-chamber.webp' },
    { title: t('infra3'), img: '/images/scenes/mains.webp' },
    { title: t('infra4'), img: '/images/project-illustrations/difc-trial-pit-excavation.webp' },
    { title: t('infra5'), img: '/images/project-illustrations/utility-tunnel-corridor.webp' },
  ];
  const mep = [
    { title: t('s3Title'), desc: t('s3Desc'), span: 'lg:col-span-7', img: '/images/scenes/pump.webp' },
    { title: t('s2Title'), desc: t('s2Desc'), span: 'lg:col-span-5', img: '/images/scenes/switchgear.webp' },
    { title: t('s7Title'), desc: t('s7Desc'), span: 'lg:col-span-5', img: '/images/scenes/power-cabling.webp' },
    { title: t('s5Title'), desc: t('s5Desc'), span: 'lg:col-span-7', img: '/images/scenes/welding.webp', welding: true },
    { title: t('s4Title'), desc: t('s4Desc'), span: 'lg:col-span-6', img: '/images/scenes/home.webp' },
    { title: t('s6Title'), desc: t('s6Desc'), span: 'lg:col-span-6', img: '/images/scenes/modular-mep.webp' },
  ];
  const equipment = [
    { value: '1,600', unit: 'm³/hr', label: t('equip1'), img: '/images/project-illustrations/saadiyat-pump-skid.webp' },
    { value: '450', unit: 'mm', label: t('equip2'), img: '/images/project-illustrations/large-diameter-pipe-install.webp' },
    { value: '1,400', unit: 'mm', label: t('equip3'), img: '/images/project-illustrations/tunnel-piping-run.webp' },
  ];
  const related = RELATED_SLUGS.map((s) => allProjects.find((x) => x.slug === s))
    .filter((x): x is NonNullable<typeof x> => Boolean(x))
    .map((x) => localizeProject(x, locale));

  return (
    <PageShell>
      <ScatterHero
        label={t('eyebrow')}
        title={t('heroBig')}
        line={t('subtitle')}
        linkLabel={t('heroScroll')}
        linkHref="#district-cooling"
        // The film: an excavator digging, a pipe lifted into place, road
        // works from the air; the first frame shows until it plays
        poster="/images/services-poster.jpg"
        portraitPoster="/images/services-poster-phone.jpg"
        avif
        video="/videos/services-1080.mp4"
        compact
      />


      <section className={`${GUTTER} pt-20 md:pt-32 pb-10 md:pb-14`}>
        <div className="mx-auto max-w-[900px] text-center flex flex-col items-center">
          <Rise><Label>{t('eyebrow')}</Label></Rise>
          <p className={`${LIGHT} mt-7 text-[30px] sm:text-[40px] md:text-[clamp(40px,3.6vw,58px)] leading-[1.08] max-w-[22ch]`}>
            <GrowText text={t('dcDescription')} stagger={0.012} />
          </p>
          <Rise delay={0.2} className="mt-10"><QuoteButton label={pd('getQuote')} /></Rise>
        </div>
        <DisciplineLinks />
      </section>

      {/* District cooling: the network, then the services as an index */}
      <section tabIndex={-1} id="district-cooling" className={`${GUTTER} pb-28 md:pb-44 scroll-mt-28`}>
        {/* How district cooling works, told step by step with the scroll */}
        <DistrictStory
          label={t('dcEyebrow')}
          title={t('dcHeadline')}
          steps={[
            { title: t('netPlant'), text: t('netStep1') },
            { title: t('netMains'), text: t('netStep2') },
            { title: t('netEts'), text: t('netStep3') },
            { title: t('netBuildings'), text: t('netStep4') },
          ]}
          legend={{ out: t('netOut'), back: t('netBack'), scope: t('netScope') }}
        />
        <div className="mt-14 md:mt-20">
          <ServiceIndex items={dc} />
        </div>
      </section>

      {/* MEP, on dark ground: photo cards */}
      <section tabIndex={-1} id="mep" className="bg-foreground text-card py-28 md:py-40 scroll-mt-0">
        <div className={`${GUTTER}`}>
          <div className="grid grid-cols-[1fr_auto] gap-x-[5vw] gap-y-6 items-center">
            <Heading label={t('mepEyebrow')} title={t('mepHeadline')} light />
            <Part kind="fan" className="w-[27vw] md:row-span-2 md:me-[5vw] max-w-[390px]" />
            <Rise delay={0.1} className="col-span-2 md:col-span-1 md:self-start"><p className="text-[16px] md:text-[18px] leading-[1.6] text-card/75 max-w-[50ch]">{t('mepDescription')}</p></Rise>
          </div>
          <div className="mt-12 grid gap-y-12 md:mt-20 md:grid-cols-2 md:gap-x-[3vw] md:gap-y-20 lg:grid-cols-12">
            {mep.map((s, i) => (
              <Rise key={s.title} className={s.span} delay={(i % 2) * 0.08}>
                <article className="group">
                  <div className={`relative aspect-[3/2] overflow-hidden rounded-xl md:aspect-auto md:h-[clamp(16rem,26vw,34rem)] ${i === 0 || i === 4 ? 'rounded-se-[clamp(3rem,7vw,9rem)]' : i === 3 ? 'rounded-ss-[clamp(3rem,7vw,9rem)]' : ''}`}>
                    <Drift amount={5}>
                      {s.welding ? <WeldingClip poster={s.img} /> : (
                        <Image src={s.img} alt="" fill sizes="(min-width: 768px) 52vw, 100vw" className="object-cover motion-safe:transition-transform duration-700 ease-out motion-safe:group-hover:scale-[1.035]" />
                      )}
                    </Drift>
                  </div>
                  <div className="mt-5 flex items-baseline gap-4 md:mt-6">
                    <span className="shrink-0 font-mono text-sm tabular-nums text-card/60" dir="ltr">{String(i + 1).padStart(2, '0')}</span>
                    <div>
                      <h3 className={`${LIGHT} text-[clamp(1.75rem,2.55vw,3.25rem)] leading-[1.08] rtl:leading-snug text-balance`}>{s.title}</h3>
                      <p className="mt-3 max-w-[58ch] text-[15px] lg:text-base leading-relaxed text-card/75 text-pretty">{s.desc}</p>
                    </div>
                  </div>
                </article>
              </Rise>
            ))}
          </div>
        </div>
      </section>

      {/* Infrastructure: the third pillar, the civil works under the road */}
      <section tabIndex={-1} id="infrastructure" className={`${GUTTER} pt-28 md:pt-44 pb-4 md:pb-6 scroll-mt-0`}>
        <div className="grid lg:grid-cols-2 gap-8 items-end">
          <Heading label={t('infraEyebrow')} title={t('infraHeadline')} />
          <Rise delay={0.1}><p className="text-[16px] md:text-[17px] leading-[1.6] font-medium text-foreground/75 max-w-[52ch]">{t('infraDescription')}</p></Rise>
        </div>
        <div className="mt-14 md:mt-20">
          <ServiceIndex items={infra} />
        </div>
      </section>

      {/* Our own equipment */}
      <section className={`${GUTTER} py-28 md:py-44`}>
        <div className="grid lg:grid-cols-2 gap-8 items-end">
          <Heading label={t('equipEyebrow')} title={t('equipHeadline')} />
          <Rise delay={0.1}><p className="text-[16px] md:text-[17px] leading-[1.6] font-medium text-foreground/75 max-w-[52ch]">{t('equipDescription')}</p></Rise>
        </div>
        <div className="mt-14 md:mt-20 grid md:grid-cols-3 gap-3 md:gap-4">
          {equipment.map((e, i) => (
            <Rise key={e.label} delay={i * 0.06}>
              <div className="group relative aspect-[4/5] md:aspect-[3/4] overflow-clip rounded-[14px] bg-foreground text-card">
                <Drift amount={8}>
                  <Image src={e.img} alt="" fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]" />
                </Drift>
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" aria-hidden="true" />
                <div className="absolute inset-x-5 md:inset-x-6 bottom-5 md:bottom-6">
                  <span className={`${LIGHT} text-[52px] md:text-[64px] leading-none`} dir="ltr">
                    {e.value}<span className="text-[22px] ms-1.5">{e.unit}</span>
                  </span>
                  <p className="mt-3 text-[13px] md:text-[14px] font-medium text-card/85">{e.label}</p>
                </div>
              </div>
            </Rise>
          ))}
        </div>
      </section>

      {/* Recent work */}
      <section className={`${GUTTER} pb-28 md:pb-44`}>
        <div className="border-t border-foreground/[0.12] pt-5 flex flex-wrap items-end justify-between gap-6">
          <Heading label={p('landmarks')} title={t('relatedHeadline')} />
          <Rise><Pill href="/projects">{t('allProjects')}</Pill></Rise>
        </div>
        <div className="mt-12 grid md:grid-cols-2 gap-3">
          {related.map((r) => (
            <Rise key={r.slug}>
              <StoryCard href={`/projects/${r.slug}`} img={r.image} tag={r.category} title={r.title} meta={r.location} cta={p('readCase')} />
            </Rise>
          ))}
        </div>
        {children}
      </section>

      <LetsTalk />
    </PageShell>
  );
}
