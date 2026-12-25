'use client';

import SoftForm from '@/components/page/SoftForm';
import { DisplayTitle } from '@/components/page/Editorial';
import editorial from '@/components/page/editorial.module.css';


import { FRAME as GUTTER } from '@/components/era/kit';

import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { Drift, ArrowCircle, Label, Rise } from '@/components/home/ui';
import { PageShell, Photo } from '@/components/page/kit';
import { articles, localizeArticle, type Locale } from '@/lib/news';

function formatDate(d: string, locale: Locale) {
  return new Date(d).toLocaleDateString(locale === 'ar' ? 'ar' : 'en-US', { timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric' });
}

export default function NewsContent() {
  const t = useTranslations('NewsPage');
  const p = useTranslations('Pages');
  const locale = useLocale() as Locale;
  const list = articles.map((a) => localizeArticle(a, locale));
  const [first, ...rest] = list;

  return (
    <PageShell>
      <section className={`${GUTTER} pt-28 md:pt-36 pb-16 md:pb-24 relative isolate overflow-clip`}>
        <SoftForm variant="sweep" side="right" />
        <div className="text-center"><Label>{t('eyebrow')}</Label></div>
        <h1 className={editorial.masthead}>
          <DisplayTitle text={t('title')} phrase="the field."/>
        </h1>
        <Link href={`/news/${first.slug}`} className="group grid lg:grid-cols-[1.6fr_1fr] gap-7 lg:gap-[5vw] items-center focus-ring">
          <Photo src={first.image} alt="" priority sizes="(min-width:1024px) 50vw, 100vw" className="aspect-[3/2] lg:aspect-[1.28]" />
          <div className="border-t border-foreground/25 pt-6">
            <Label>{first.category} · {formatDate(first.date, locale)}</Label>
            <h2 className="my-5 text-[clamp(1.75rem,2.8vw,4rem)] leading-tight tracking-tight">{first.title}</h2>
            <p className="max-w-[50ch] text-muted-foreground">{first.excerpt}</p>
            <span className="mt-7 inline-flex items-center gap-3 type-action">
              {p('readArticle')}<ArrowCircle className="size-10 bg-foreground text-white transition-colors group-hover:bg-accent" />
            </span>
          </div>
        </Link>
      </section>

      <section className={`${GUTTER} pb-28 md:pb-44`}>
        <div className="border-t border-foreground/[0.12] pt-5" />
        <Rise><Label>{p('allInsights')}</Label></Rise>
        <div className="mt-12 md:mt-16 grid md:grid-cols-2 gap-x-[7vw] gap-y-14">
          {rest.map((a, i) => (
            <Rise key={a.slug} className="md:even:translate-y-14" delay={(i % 2) * 0.06}>
              <Link href={`/news/${a.slug}`} className="group block focus-ring ">
                <div className="relative aspect-[3/2] overflow-clip">
                  <Drift amount={i % 2 ? 6 : 9}>
                    <Image src={a.image} alt="" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                  </Drift>
                </div>
                <div className="mt-5"><Label>{formatDate(a.date, locale)} · {a.category}</Label></div>
                <h2 className="mt-3 type-card-title group-hover:text-accent transition-colors">{a.title}</h2>
                <p className="mt-2 type-summary text-foreground/70 max-w-[56ch]">{a.excerpt}</p>
              </Link>
            </Rise>
          ))}
        </div>
      </section>
    </PageShell>
  );
}
