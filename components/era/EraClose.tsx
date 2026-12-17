'use client';

import GrowText from '@/components/page/GrowText';

import flow from './flow.module.css';

import EvClosing from '../home/EvClosing';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { Copper, CountUp, DECO, FRAME, Photo, Rise } from './kit';

// The work in figures: three numbers set as large as the page allows in
// thin figures, the unit in copper beside each and its meaning on the end
// side, one under another, with fine rules between.
export function EraFigures() {
  const t = useTranslations('Era.figures');
  const rows = ['f1', 'f2', 'f3'] as const;
  return (
    <section className="bg-background text-foreground pt-28 md:pt-40 pb-20 md:pb-28">
      <div className={FRAME}>
        <h2 className={`font-serif text-[clamp(42px,5vw,96px)] tracking-[-0.04em] leading-tight`}><GrowText text={t('title')} /></h2>
        <ul className="mt-12 md:mt-20">
          {rows.map((r, i) => (
            <Rise as="li" key={r} delay={i * 0.06} className="grid md:grid-cols-12 gap-x-8 gap-y-3 items-end border-t border-foreground/15 py-8 md:py-10">
              <p className="md:col-span-8 flex items-baseline gap-4">
                <CountUp value={t(`${r}v`)} className={`${DECO} font-light text-[25vw] md:text-[14vw] leading-[0.8]`} />
                <Copper className="font-deco uppercase text-[7vw] md:text-[3.4vw] font-light">{t(`${r}u`)}</Copper>
              </p>
              <p className="md:col-span-4 text-[17px] md:text-[19px] leading-[1.5] md:pb-[1.4vw]">{t(r)}</p>
            </Rise>
          ))}
        </ul>
      </div>
    </section>
  );
}

// Where to next: two large doors, each a photograph with its name in
// capitals and a line, the arrow turning on hover
export function EraEntry() {
  const t = useTranslations('Era.entry');
  const cards = [
    { k: 'c1', href: '/projects', img: '/images/site/utility-tunnel-corridor.jpg' },
    { k: 'c2', href: '/services', img: '/images/home/ets-valves.jpg' },
  ] as const;
  return (
    <section data-section="explore" className="bg-background text-foreground py-16 md:py-24">
      <div className={FRAME}>
        <h2 className={`font-serif text-[clamp(42px,5vw,96px)] tracking-[-0.04em] leading-tight`}><GrowText text={t('title')} /></h2>
        <div className="mt-6 md:mt-9 flex flex-col md:flex-row gap-4 md:h-[clamp(350px,34vw,660px)]">
          {cards.map((c, i) => (
            <Rise key={c.k} delay={i * 0.08} className="min-w-0 md:flex-1 motion-safe:transition-[flex-grow] duration-700 ease-out md:hover:grow-[1.4] md:focus-within:grow-[1.4]">
              <Link href={c.href} className="group relative block aspect-[4/3] md:aspect-auto md:h-full overflow-clip bg-foreground transition-colors duration-500 focus-ring">
                <span className={`${flow.photo} absolute inset-0 motion-safe:transition-transform duration-[1.4s] ease-out motion-safe:group-hover:scale-[1.05]`}>
                  <Photo src={c.img} sizes="(min-width: 768px) 46vw, 100vw" />
                </span>
                {/* a scrim under the words */}
                <span className="absolute inset-x-0 bottom-0 h-5/6 bg-gradient-to-t from-foreground/90 to-transparent" aria-hidden="true" />
                <div className="absolute inset-0 text-white p-5 lg:p-9 flex flex-col justify-between">
                  <span className="self-start w-14 h-14 rounded-full bg-white text-foreground flex items-center justify-center transition-transform duration-500 group-hover:-rotate-45 rtl:group-hover:rotate-45" aria-hidden="true">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="rtl:-scale-x-100"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                  </span>
                  <span>
                    <span className="block font-deco uppercase font-light text-[8vw] md:text-[2.9vw] leading-[1]">{t(c.k)}</span>
                    <span className="mt-3 block text-[16px] md:text-[17px] max-w-[38ch]">{t(`${c.k}t`)}</span>
                  </span>
                </div>
              </Link>
            </Rise>
          ))}
        </div>
      </div>
    </section>
  );
}

export function EraClosing({ onQuote }: { onQuote: () => void }) {
  return (
    <div className="font-sans bg-card">
      <EvClosing onQuote={onQuote} />
    </div>
  );
}
