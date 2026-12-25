'use client';

import SoftForm from '@/components/page/SoftForm';
import editorial from '@/components/page/editorial.module.css';


import { FRAME as GUTTER } from '@/components/era/kit';

import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Drift, ArrowCircle, Label, Rise, SERIF } from '@/components/home/ui';
import { LetsTalk, PageShell, TitleHero } from '@/components/page/kit';

const MAP = 'https://www.google.com/maps/search/?api=1&query=Island+Tower+Electromechanical+Works+Damascus+Street+Dubai';

function Inbox({ label, value, href, text, icon }: { label: string; value: string; href: string; text: string; icon: React.ReactNode }) {
  return (
    <a href={href} className={`group flex flex-col justify-between border-t border-foreground/25 py-5 focus-ring`}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <Label>{label}</Label>
          <p className="mt-4 text-[18px] font-medium tracking-[-0.01em] group-hover:text-accent transition-colors [overflow-wrap:anywhere]" dir="ltr">{value}</p>
        </div>
        <span className="shrink-0 w-9 h-9 rounded-full border border-foreground/30 group-hover:bg-foreground group-hover:text-white transition-colors flex items-center justify-center" aria-hidden="true">{icon}</span>
      </div>
      <p className="mt-8 text-[13px] leading-[1.5] font-medium text-foreground/65 max-w-[30ch]">{text}</p>
    </a>
  );
}

export default function ContactContent() {
  const t = useTranslations('ContactPage');
  const nav = useTranslations('Nav');
  const p = useTranslations('Pages');

  return (
    <PageShell>
      <TitleHero phrase="Tell us" detail="/images/scenes/connection.webp" image="/images/scenes/engineering-plans.webp" label={t('eyebrow')} title={t('title')} sub={t('subtitle')}>
        <a href="#contact-form" className="type-action inline-flex gap-6 items-center border-b border-current pb-2 focus-ring">{nav('getQuote')} <span aria-hidden="true">↓</span></a>
      </TitleHero>

      <section className={`${GUTTER} pb-28 md:pb-44 relative isolate overflow-clip`}>
        <SoftForm variant="arc" side="right" />
        <Rise className="grid lg:grid-cols-3 gap-6">
          <Inbox
            label={p('generalLabel')} value="info@islandtoweruae.ae" href="mailto:info@islandtoweruae.ae" text={p('generalText')}
            icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><polyline points="22,6 12,13 2,6" /></svg>}
          />
          <Inbox
            label={t('callUs')} value="+971 4 257 3677" href="tel:+97142573677" text={t('dubaiLine')}
            icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" /></svg>}
          />
          <Inbox
            label={p('careersLabel')} value="careers@islandtoweruae.ae" href="mailto:careers@islandtoweruae.ae" text={p('careersText')}
            icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" /></svg>}
          />
        </Rise>
      </section>

      {/* Offices beside a large photograph */}
      <section className={`${GUTTER} pb-28 md:pb-44 relative isolate overflow-clip`}>
        <SoftForm variant="sweep" side="left" />
        <div className={`${editorial.expand} grid lg:grid-cols-[.95fr_1.25fr] min-h-[560px]`}>
          <Rise className="h-full">
            <div className="relative h-full min-h-[420px] overflow-clip bg-foreground">
              <Image src="/images/site/dubai-office-view.webp" alt="" fill sizes="(min-width: 1024px) 38vw, 100vw" className="object-cover object-[82%_top]" />
              <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(90deg,rgba(12,12,10,0.84),rgba(12,12,10,0.62)_58%,rgba(12,12,10,0.12))] rtl:-scale-x-100" />
              <div className="relative h-full flex flex-col justify-between p-7 lg:p-[4vw] text-card">
                <div>
                  <Label light>{p('hqLabel')}</Label>
                  <h2 className={`${SERIF} mt-6 text-[34px] md:text-[3.2vw] leading-[1.2] max-w-[18ch]`}>{p('hqTitle')}</h2>
                </div>
                <div className="flex flex-col gap-6">
                  <div>
                    <p className="type-label text-card/85">{t('headOffice')} · {t('dubaiCity')}</p>
                    <p className="mt-2 text-[18px] leading-[1.35] font-medium max-w-[26ch]">{t('dubaiLine')}</p>
                  </div>
                  <div>
                    <p className="type-label text-card/85">{t('regionalOffice')}</p>
                    <p className="mt-2 text-[16px] font-medium">{t('riyadhLine')}</p>
                  </div>
                  <a href={MAP} target="_blank" rel="noopener noreferrer" className="group inline-flex w-fit items-center gap-2 type-action focus-ring">
                    {p('showMap')}<ArrowCircle className="w-7 h-7 bg-accent text-white transition-transform group-hover:translate-x-0.5" />
                  </a>
                </div>
              </div>
            </div>
          </Rise>
          <Rise delay={0.06} className="h-full">
            <div className="relative h-full min-h-[320px] overflow-clip">
              <Drift amount={12}>
                <Image src="/images/project-illustrations/utility-tunnel-corridor.webp" alt="" fill sizes="(min-width: 1024px) 62vw, 100vw" className="object-cover" />
              </Drift>
            </div>
          </Rise>
        </div>
      </section>

      <LetsTalk id="contact-form" />
    </PageShell>
  );
}
