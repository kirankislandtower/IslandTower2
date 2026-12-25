'use client';

import HomeHeading from '@/components/era/HomeHeading';

import flow from '../era/flow.module.css';
import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { articles, localizeArticle, type Locale } from '@/lib/news';
import { Rise, SERIF } from './ui';
import { FRAME } from '../era/kit';

function Arrow() {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
      className="shrink-0 rtl:-scale-x-100 motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5">
      <path d="M5 19 19 5M5 5h14v14" />
    </svg>
  );
}

export default function EvInsights() {
  const t = useTranslations('Home2.insights');
  const locale = useLocale() as Locale;
  const stories = articles.slice(0, 4).map(article => localizeArticle(article, locale));
  const date = new Intl.DateTimeFormat(locale === 'ar' ? 'ar-AE' : 'en-GB', {
    day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
  });

  function metadata(article: typeof stories[number]) {
    return (
      <div className="flex items-center flex-wrap gap-x-2.5 gap-y-1 text-[12px] rtl:text-[14px] leading-snug text-muted-foreground">
        <span className="uppercase tracking-[.06em] font-medium">{article.category}</span>
        <span aria-hidden="true" className="h-1 w-1 rounded-full bg-accent" />
        <time dateTime={article.date}>{date.format(new Date(article.date))}</time>
      </div>
    );
  }

  const photo = 'object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:ease-out motion-safe:group-hover:scale-105';

  return (
    <section id="insights" data-section="insights" aria-labelledby="insights-title"
      className={`bg-background text-foreground ${FRAME} pb-20 md:pb-32 scroll-mt-20`}>
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-foreground/25 pt-9 md:pt-12 mb-8 md:mb-12">
        <h2 id="insights-title" className={`${SERIF} uppercase text-[clamp(44px,6.5vw,108px)] leading-none rtl:leading-tight`}><HomeHeading text={t('label')} /></h2>
        <Link href="/news" className="group focus-ring inline-flex items-center gap-2 md:gap-4 min-h-11 px-4 md:px-6 border border-foreground/30 rounded-full type-action hover:bg-foreground hover:text-white transition-colors">
          {t('all')}<Arrow />
        </Link>
      </div>

      <ol className="grid sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10">
        {stories.map((article, i) => (
          <li key={article.slug} className="lg:even:mt-14">
            <Rise delay={i * 0.06}>
              <Link href={`/news/${article.slug}`} className="group block focus-ring">
                <div className={`${flow.unveil} relative aspect-[3/2] lg:aspect-[5/6] mb-5 overflow-clip bg-muted`}>
                  <div className={`absolute inset-0 ${flow.photo}`}>
                    <Image src={article.image} alt="" fill
                      sizes="(min-width:1024px) 25vw, (min-width:640px) 50vw, 100vw" className={photo} />
                  </div>
                  <span className="absolute end-4 bottom-4 grid place-items-center size-10 rounded-full bg-background group-hover:bg-accent group-hover:text-white transition-colors">
                    <Arrow />
                  </span>
                </div>
                {metadata(article)}
                <h3 data-fade="mobile" data-fade-delay=".1" className={`${SERIF} mt-3 text-[clamp(24px,1.9vw,38px)] leading-[1.14] rtl:leading-[1.4] text-pretty`}>
                  <span className={flow.inkLink}>{article.title}</span>
                </h3>
              </Link>
            </Rise>
          </li>
        ))}
      </ol>
    </section>
  );
}
