'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { ArrowCircle, Drift, EASE, GUTTER, Label, Rise, SERIF, SoftReveal } from '@/components/home/ui';
import { BigQuote, PageShell, TitleHero } from '@/components/page/kit';
import { projects as allProjects, localizeProject, type LocalizedProject, type Locale } from '@/lib/projects';

// Projects as an editorial gallery: centred title with the clients' marks,
// the largest contract shown wide, a quiet row of filters with counts, then
// the work in asymmetric pairs (one wide picture, one tall one set lower,
// swapping sides each row), each with its number, title, client and value
// set cleanly under the picture. Pictures drift with the scroll; text fades
// up softly as it arrives.
const CATEGORY_KEYS = ['all', 'District Cooling', 'Flushing', 'MEP Engineering', 'Infrastructure'] as const;
const MARKS = ['empower', 'emicool', 'emaar', 'rta', 'nakheel', 'dubai-municipality'];

export default function ProjectsContent() {
  const t = useTranslations('ProjectsPage');
  const p = useTranslations('Pages');
  const d = useTranslations('ProjectDetail');
  const a = useTranslations('AboutPage');
  const locale = useLocale() as Locale;
  const [cat, setCat] = useState<(typeof CATEGORY_KEYS)[number]>('all');

  const all = useMemo(() => allProjects.map((x) => localizeProject(x, locale)), [locale]);
  const count = (k: (typeof CATEGORY_KEYS)[number]) => (k === 'all' ? all.length : all.filter((x) => x.categoryKey === k).length);
  const list = useMemo(() => all.filter((x) => cat === 'all' || x.categoryKey === cat), [all, cat]);
  // The largest contract leads when everything is shown
  const featured = cat === 'all' ? list[0] : undefined;
  const rest = featured ? list.slice(1) : list;
  const rows: LocalizedProject[][] = [];
  for (let i = 0; i < rest.length; i += 2) rows.push(rest.slice(i, i + 2));

  const label: Record<(typeof CATEGORY_KEYS)[number], string> = {
    all: t('categoryAll'),
    'District Cooling': t('categoryDistrictCooling'),
    Flushing: t('categoryFlushing'),
    'MEP Engineering': t('categoryMep'),
    Infrastructure: t('categoryInfrastructure'),
  };

  return (
    <SoftReveal>
      <PageShell>
        <TitleHero label={t('eyebrow')} title={t('title')} sub={t('subtitle')}>
          <ul className="flex flex-wrap items-center justify-center gap-x-8 gap-y-4 md:gap-x-12 bg-[#f4f3ea] isolate">
            {MARKS.map((m) => (
              <li key={m} className="relative w-[72px] md:w-[84px] h-[40px] md:h-[46px]">
                <Image src={`/images/clients/${m}.jpg`} alt="" fill sizes="84px" className="object-contain mix-blend-multiply" />
              </li>
            ))}
          </ul>
        </TitleHero>

        <section className={`${GUTTER} pb-28 md:pb-44`}>
          {featured && <Featured x={featured} badge={t('featured')} valueLabel={d('contractValue')} cta={p('readCase')} />}

          {/* Filters: plain words with their counts, the chosen one underlined */}
          <Rise className={`${featured ? 'mt-20 md:mt-28' : ''} border-t border-[#1a1a17]/12 pt-6 flex gap-x-7 md:gap-x-10 gap-y-3 overflow-x-auto no-scrollbar`}>
            {CATEGORY_KEYS.map((k) => {
              const on = cat === k;
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => setCat(k)}
                  aria-pressed={on}
                  className={`group shrink-0 relative pb-2 text-[15px] md:text-[17px] font-medium cursor-pointer focus-ring transition-colors ${on ? 'text-[#1a1a17]' : 'text-[#1a1a17]/45 hover:text-[#1a1a17]/80'}`}
                >
                  {label[k]}
                  <sup className="ms-1 text-[11px] tabular-nums">{String(count(k)).padStart(2, '0')}</sup>
                  <span className={`absolute inset-x-0 bottom-0 h-px bg-accent origin-left rtl:origin-right transition-transform duration-500 ${on ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-50'}`} />
                </button>
              );
            })}
          </Rise>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={cat}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.6, ease: EASE }}
              className="mt-12 md:mt-16 flex flex-col gap-14 md:gap-20"
            >
              {rows.map((row, r) => {
                const flip = r % 2 === 1;
                return (
                  <div key={row[0].slug} className="grid md:grid-cols-12 gap-x-6 lg:gap-x-10 gap-y-16 items-start">
                    {row.map((x, i) => {
                      const wide = flip ? i === 1 : i === 0;
                      const n = (featured ? 2 : 1) + r * 2 + i;
                      return (
                        <div
                          key={x.slug}
                          className={wide ? 'md:col-span-7' : `md:col-span-5 ${row.length > 1 ? 'md:mt-20' : ''}`}
                        >
                          <Rise>
                            <Card x={x} n={n} tall={!wide} valueLabel={d('contractValue')} />
                          </Rise>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </motion.div>
          </AnimatePresence>
          {list.length === 0 && <p className="py-16 text-center text-[15px] font-medium text-[#1a1a17]/60">{t('noProjects')}</p>}
        </section>

        <div className="border-t border-[#1a1a17]/12 mx-[18px] md:mx-6 lg:mx-8" />
        <BigQuote label={p('fromChairman')} quote={a('chairmanMotto')} name={a('chairmanName')} role={`${a('chairmanTitle')} · ${a('chairmanOrg')}`} img="/images/team/sasikumar-chairman.png" />
      </PageShell>
    </SoftReveal>
  );
}

// The largest contract, wide, with its title and value over the picture
function Featured({ x, badge, valueLabel, cta }: { x: LocalizedProject; badge: string; valueLabel: string; cta: string }) {
  return (
    <Rise>
      <Link href={`/projects/${x.slug}`} className="group relative block overflow-hidden rounded-[16px] md:rounded-[22px] aspect-[4/5] sm:aspect-[16/10] lg:aspect-[21/9] bg-[#1a1a17] text-[#f4f3ea] focus-ring">
        <Drift amount={8}>
          <Image src={x.image} alt={x.title} fill priority sizes="100vw" className="object-cover transition-transform duration-[1.4s] ease-out group-hover:scale-[1.03]" />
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
            <p className="mt-3 text-[14px] md:text-[15px] font-medium text-[#f4f3ea]/75">{[x.client, x.location].filter(Boolean).join(' · ')}</p>
          </div>
          <div className="flex items-end gap-5 shrink-0">
            {x.contractValue && (
              <div className="text-start md:text-end">
                <span className="block text-[11px] tracking-[0.12em] uppercase font-medium text-[#f4f3ea]/60">{valueLabel}</span>
                <span className={`${SERIF} block mt-1 text-[30px] md:text-[40px] leading-none`} dir="ltr">{x.contractValue}</span>
              </div>
            )}
            <span className="inline-flex items-center gap-3 h-11 ps-5 pe-1.5 rounded-full bg-[#f4f3ea] text-[#1a1a17] text-[14px] font-medium">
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
  return (
    <Link href={`/projects/${x.slug}`} className="group block focus-ring rounded-[14px]">
      <div className={`relative overflow-hidden rounded-[12px] md:rounded-[16px] bg-[#e7e5da] ${tall ? 'aspect-[4/5]' : 'aspect-[3/2]'}`}>
        <Drift>
          <Image
            src={x.image}
            alt={x.title}
            fill
            sizes={tall ? '(min-width: 768px) 40vw, 100vw' : '(min-width: 768px) 58vw, 100vw'}
            className="object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-[1.03]"
          />
        </Drift>
        <span className="absolute top-4 start-4 inline-flex items-center gap-2 h-7 px-2.5 rounded-full bg-black/35 backdrop-blur-md border border-white/15 text-[11px] font-medium text-[#f4f3ea]">
          <span className="w-[5px] h-[5px] rounded-full bg-accent" aria-hidden="true" />
          {x.category}
        </span>
      </div>
      <div className="mt-5 pt-4 border-t border-[#1a1a17]/15 grid grid-cols-[auto_1fr_auto] gap-x-4 md:gap-x-6 items-start">
        <span className="font-mono text-[12px] tabular-nums text-[#1a1a17]/50 pt-1.5" dir="ltr">{String(n).padStart(2, '0')}</span>
        <div className="min-w-0">
          <h3 className={`${SERIF} text-[22px] md:text-[28px] leading-[1.12] tracking-[-0.01em] transition-colors group-hover:text-[#1a1a17]/75`}>{x.title}</h3>
          <p className="mt-2 text-[13px] md:text-[14px] font-medium text-[#1a1a17]/60">{[x.client, x.location].filter(Boolean).join(' · ')}</p>
        </div>
        <div className="flex flex-col items-end gap-3 pt-1">
          {x.contractValue && (
            <span className="text-end">
              <span className="sr-only">{valueLabel}: </span>
              <span className="text-[13px] md:text-[14px] font-semibold whitespace-nowrap" dir="ltr">{x.contractValue}</span>
            </span>
          )}
          <ArrowCircle className="bg-[#1a1a17] text-[#f4f3ea] transition-colors duration-300 group-hover:bg-accent" />
        </div>
      </div>
    </Link>
  );
}
