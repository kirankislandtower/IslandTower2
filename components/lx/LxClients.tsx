'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { DISPLAY, FRAME, MaskLines } from './kit';

// The clients and authorities, as one slow band of their marks that runs
// across the page and pauses under the pointer.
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

export default function LxClients() {
  const t = useTranslations('Home3.clients');
  const row = (copy: number) => (
    <ul className="flex shrink-0 items-center gap-6 md:gap-8 pe-6 md:pe-8" aria-hidden={copy === 1 ? true : undefined}>
      {LOGOS.map((l) => (
        <li key={l.file} className="relative shrink-0 w-[150px] md:w-[200px] h-[96px] md:h-[120px] rounded-[18px] bg-white overflow-hidden">
          <Image src={`/images/clients/${l.file}.jpg`} alt={copy === 1 ? '' : l.name} fill sizes="200px" className="object-contain p-2 md:p-3 scale-[1.25]" />
        </li>
      ))}
    </ul>
  );
  return (
    <section data-section="clients" className="bg-[#eceef0] text-[#0e0f11] pt-32 md:pt-48 pb-8">
      <h2 className={`${FRAME} ${DISPLAY} text-[9vw] sm:text-[6.4vw] lg:text-[4vw] max-w-[22ch] text-balance`}>
        <MaskLines lines={[t('title')]} />
      </h2>
      <div className="logo-marquee mt-14 md:mt-20 overflow-hidden" dir="ltr">
        <div className="logo-marquee-track flex w-max">
          {row(0)}
          {row(1)}
        </div>
      </div>
    </section>
  );
}
