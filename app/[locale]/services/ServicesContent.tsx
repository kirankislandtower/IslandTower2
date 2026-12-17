'use client';

import { FRAME as GUTTER } from '@/components/era/kit';

import Image from 'next/image';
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
// photo cards on dark ground, our own equipment carrying its figures, the
// recent work, and the form.
const RELATED_SLUGS = [
  'jumeirah-village-triangle-district-cooling-phase-3',
  'saadiyat-chilled-water-flushing',
];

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

export default function ServicesContent() {
  const t = useTranslations('ServicesPage');
  const p = useTranslations('Pages');
  const pd = useTranslations('ProjectDetail');
  const locale = useLocale() as Locale;

  const dc = [
    { title: t('dc4Title'), desc: t('dc4Desc'), img: '/images/projects/shindagha-pipe-trench-shoring.jpg' },
    { title: t('s1Title'), desc: t('s1Desc'), img: '/images/projects/jvt-tank-installation.jpg' },
    { title: t('dc2Title'), desc: t('dc2Desc'), img: '/images/projects/saadiyat-flushing-equipment.jpg' },
    { title: t('dc3Title'), desc: t('dc3Desc'), img: '/images/projects/tecom-mechanical-room.jpg' },
    { title: t('dc5Title'), desc: t('dc5Desc'), img: '/images/site/rooftop-cooling-equipment.jpg' },
    { title: t('dc6Title'), desc: t('dc6Desc'), img: '/images/projects/weld-inspection-tecom.jpg' },
  ];
  const mep = [
    { title: t('s3Title'), desc: t('s3Desc'), img: '/images/projects/chilled-water-pump-replacement.jpg' },
    { title: t('s2Title'), desc: t('s2Desc'), img: '/images/projects/electrical-panel-works.jpg' },
    { title: t('s7Title'), desc: t('s7Desc'), img: '/images/projects/dragonmart-corridor-cabling.jpg' },
    { title: t('s5Title'), desc: t('s5Desc'), img: '/images/projects/fabrication-piping-skid.jpg' },
    { title: t('s4Title'), desc: t('s4Desc'), img: '/images/projects/green-field-storage-tank.jpg' },
    { title: t('s6Title'), desc: t('s6Desc'), img: '/images/site/mep-corridor-interior.jpg' },
  ];
  const equipment = [
    { value: '1,600', unit: 'm³/hr', label: t('equip1'), img: '/images/projects/saadiyat-pump-skid.jpg' },
    { value: '450', unit: 'mm', label: t('equip2'), img: '/images/site/large-diameter-pipe-install.jpg' },
    { value: '1,400', unit: 'mm', label: t('equip3'), img: '/images/site/tunnel-piping-run.jpg' },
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
        image="/images/services-poster.jpg"
        video="/videos/services"
        compact
      />

      {/* One plain statement, set large, and the one action */}
      <section className={`${GUTTER} pt-28 md:pt-44 pb-10 md:pb-14`}>
        <div className="mx-auto max-w-[900px] text-center flex flex-col items-center">
          <Rise><Label>{t('eyebrow')}</Label></Rise>
          <p className={`${LIGHT} mt-7 text-[30px] sm:text-[40px] md:text-[clamp(40px,3.6vw,58px)] leading-[1.08] max-w-[22ch]`}>
            <GrowText text={t('dcDescription')} stagger={0.012} />
          </p>
          <Rise delay={0.2} className="mt-10"><QuoteButton label={pd('getQuote')} /></Rise>
        </div>
      </section>

      {/* District cooling: the network, then the services as an index */}
      <section id="district-cooling" className={`${GUTTER} pb-28 md:pb-44 scroll-mt-28`}>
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
      <section id="mep" className="bg-foreground text-card py-28 md:py-40 scroll-mt-0">
        <div className={`${GUTTER}`}>
          <div className="grid lg:grid-cols-2 gap-8 items-end">
            <Heading label={t('mepEyebrow')} title={t('mepHeadline')} light />
            <Rise delay={0.1}><p className="text-[16px] md:text-[17px] leading-[1.6] font-medium text-card/70 max-w-[52ch]">{t('mepDescription')}</p></Rise>
          </div>
          <div className="mt-14 md:mt-20 grid sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
            {mep.map((s, i) => (
              <Rise key={s.title} delay={(i % 3) * 0.06}>
                <article className="group relative h-full min-h-[420px] md:min-h-[480px] overflow-hidden rounded-[14px] bg-card/[0.06] transition-transform duration-500 ease-out hover:-translate-y-0.5">
                  <Drift amount={i % 2 ? 7 : 10}>
                    <Image src={s.img} alt="" fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]" />
                  </Drift>
                  <div className="absolute inset-0 bg-gradient-to-t from-foreground via-foreground/55 to-foreground/0" aria-hidden="true" />
                  <div className="absolute inset-x-5 md:inset-x-6 bottom-5 md:bottom-6">
                    <span className="font-mono text-[12px] tabular-nums text-card/55" dir="ltr">{String(i + 1).padStart(2, '0')}</span>
                    <h3 className={`${LIGHT} mt-2 text-[26px] md:text-[30px] leading-[1.02]`}>{s.title}</h3>
                    <p className="mt-3 text-[14px] leading-[1.55] font-medium text-card/75">{s.desc}</p>
                  </div>
                </article>
              </Rise>
            ))}
          </div>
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
              <div className="group relative aspect-[4/5] md:aspect-[3/4] overflow-hidden rounded-[14px] bg-foreground text-card">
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
      </section>

      <LetsTalk />
    </PageShell>
  );
}
