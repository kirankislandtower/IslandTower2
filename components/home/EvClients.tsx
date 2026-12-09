'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { GUTTER, SERIF, Label, Rise, Pill } from './ui';

// Clients and approving authorities: a heading, then one quiet row of their
// marks in full colour straight on the cream ground.
const LOGOS = [
  { file: 'empower', name: 'Empower' },
  { file: 'emicool', name: 'Emicool' },
  { file: 'rta', name: 'RTA' },
  { file: 'emaar', name: 'Emaar' },
  { file: 'tabreed', name: 'Tabreed' },
  { file: 'dubai-municipality', name: 'Dubai Municipality' },
  { file: 'nakheel', name: 'Nakheel' },
  { file: 'pdc', name: 'PDC' },
  { file: 'wasl', name: 'Wasl' },
  { file: 'expo-2020-dubai', name: 'Expo 2020 Dubai' },
  { file: 'neom', name: 'NEOM' },
];

export default function EvClients() {
  const t = useTranslations('Home2.clients');
  return (
    <section data-section="clients" className={`bg-[#f4f3ea] text-[#1a1a17] ${GUTTER} pt-0 pb-20 md:pb-32`}>
      <div className="border-t border-[#1a1a17]/12 pt-5 grid md:grid-cols-2 gap-6 md:gap-14 items-end">
        <div>
          <Rise><Label>{t('label')}</Label></Rise>
          <Rise delay={0.04}>
            <h2 className={`${SERIF} mt-6 text-[30px] md:text-[40px] leading-[1.15] max-w-[20ch]`}>{t('title')}</h2>
          </Rise>
        </div>
        <Rise delay={0.08}>
          <p className="text-[15px] md:text-[16px] leading-[1.6] font-medium text-[#1a1a17]/75 max-w-[46ch]">{t('text')}</p>
          <div className="mt-6"><Pill href="/projects">{t('more')}</Pill></div>
        </Rise>
      </div>

      <Rise delay={0.1} className="mt-12 md:mt-16">
        <ul className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 xl:grid-cols-11 gap-x-4 gap-y-8 items-center justify-items-center bg-[#f4f3ea] isolate">
          {LOGOS.map((l) => (
            <li key={l.file} className="relative w-full max-w-[96px] md:max-w-[108px] h-[52px] md:h-[60px]">
              <Image
                src={`/images/clients/${l.file}.jpg`}
                alt={l.name}
                fill
                sizes="108px"
                className="object-contain mix-blend-multiply"
              />
            </li>
          ))}
        </ul>
      </Rise>
    </section>
  );
}
