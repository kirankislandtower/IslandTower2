'use client';

import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { projects as allProjects, localizeProject, type Locale } from '@/lib/projects';
import { Btn, DISPLAY, FRAME, MaskLines, Rise } from './kit';

// Featured work: six landmark contracts in two columns, the end column
// stepped down so the pictures stagger. Each card is a large rounded photo,
// then the disciplines it took, then the project and where it is. Over a
// picture the pointer reads "View".
const FEATURED = [
  'jumeirah-village-south-district-cooling',
  'dubai-beachfront-chilled-water-network',
  'al-shindagha-corridor-chilled-water',
  'abu-dhabi-airport-chilled-water-network',
  'saadiyat-chilled-water-flushing',
  'dubai-airport-terminal-c3-fresh-air-plant',
];

export default function LxWork() {
  const t = useTranslations('Home3.work');
  const tags = useTranslations('Home3.tags');
  const locale = useLocale() as Locale;
  const list = FEATURED.map((s) => allProjects.find((p) => p.slug === s))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))
    .map((p) => localizeProject(p, locale));
  const cols = [list.filter((_, i) => i % 2 === 0), list.filter((_, i) => i % 2 === 1)];

  return (
    <section data-section="projects" className="bg-[#eceef0] text-[#0e0f11] pt-20 md:pt-28 pb-32 md:pb-44">
      <div className={`${FRAME} grid lg:grid-cols-12 gap-x-8 gap-y-6 items-end`}>
        <h2 className={`${DISPLAY} lg:col-span-7 text-[15vw] sm:text-[11vw] lg:text-[8.4vw]`}>
          <MaskLines lines={[t('title')]} />
        </h2>
        <Rise className="lg:col-span-4 lg:col-start-9 lg:pb-[1.2vw]">
          <p className="text-[17px] md:text-[18px] leading-[1.55] max-w-[38ch]">{t('text')}</p>
        </Rise>
      </div>

      <div className={`${FRAME} mt-14 md:mt-24 grid md:grid-cols-2 gap-x-6 lg:gap-x-8`}>
        {cols.map((col, c) => (
          <ul key={c} className={`flex flex-col gap-14 md:gap-24 ${c === 1 ? 'mt-14 md:mt-[22vw]' : ''}`}>
            {col.map((p) => (
              <Rise as="li" key={p.slug}>
                <Card p={p} tags={tags.has(p.slug) ? tags(p.slug) : p.category} view={t('view')} />
              </Rise>
            ))}
          </ul>
        ))}
      </div>

      <div className={`${FRAME} mt-20 md:mt-28 flex justify-center`}>
        <Btn href="/projects" tone="ink" size="lg">{t('all')}</Btn>
      </div>
    </section>
  );
}

type P = ReturnType<typeof localizeProject>;

function Card({ p, tags, view }: { p: P; tags: string; view: string }) {
  const name = p.title.split(/\s[—–-]\s/)[0];
  return (
    <Link href={`/projects/${p.slug}`} className="group block focus-ring rounded-[20px]" data-cursor={view}>
      <div className="relative aspect-[4/3] overflow-hidden rounded-[20px] bg-[#d9dce0] [transform:translateZ(0)]">
        <Image
          src={p.image}
          alt={p.title}
          fill
          sizes="(min-width: 768px) 48vw, 100vw"
          className="object-cover transition-transform duration-[1.4s] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.06]"
        />
      </div>
      <h3 className="mt-5 text-[26px] md:text-[clamp(26px,2.3vw,38px)] leading-[1.08] font-medium tracking-[-0.03em] transition-colors duration-300 group-hover:text-accent">
        {name}
      </h3>
      <p className="mt-2 text-[16px]">
        {[p.client?.replace(/\s*\(.*\)\s*/, ''), p.location].filter(Boolean).join(', ')}
      </p>
      <p className="mt-1 text-[16px] text-[#0e0f11]/65">{tags}</p>
    </Link>
  );
}
