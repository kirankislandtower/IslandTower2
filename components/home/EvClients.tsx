'use client';

import Image from 'next/image';
import { m as motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { SERIF, Label, Rise, Pill } from './ui';
import { FRAME, useReducedMotion } from '../era/kit';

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
  const reduce = useReducedMotion();
  const t = useTranslations('Home2.clients');
  return (
    <section data-section="clients" className={`bg-background text-foreground ${FRAME} pt-12 pb-20 md:pb-32`}>
      <div className="border-t border-foreground/[0.12] pt-5 grid md:grid-cols-2 gap-6 md:gap-14 items-end">
        <div>
          <Rise><Label>{t('label')}</Label></Rise>
          <Rise delay={0.04}>
            <h2 className={`${SERIF} mt-6 text-[30px] md:text-[clamp(40px,4vw,74px)] leading-[1.15] max-w-[21ch] text-balance`}>{t('title')}</h2>
          </Rise>
        </div>
        <Rise delay={0.08}>
          <p className="text-[15px] md:text-[16px] leading-[1.6] font-medium text-foreground/75 max-w-[46ch]">{t('text')}</p>
          <div className="mt-6"><Pill href="/projects">{t('more')}</Pill></div>
        </Rise>
      </div>

      <div className="mt-10 md:mt-14 border-y border-foreground/15 py-6">
        <ul className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 xl:grid-cols-11 gap-x-3 gap-y-6 items-center justify-items-center bg-background isolate">
          {LOGOS.map((l, i) => (
            <motion.li key={l.file}
              initial={false} whileInView={reduce ? undefined : { y: [16, 0], scale: [0.9, 1] }}
              viewport={{ once: true }} transition={{ duration: 0.5, delay: i * 0.045 }}
              className="relative bg-background w-full max-w-[96px] md:max-w-[108px] h-[52px] md:h-[60px]">
              <Image
                src={`/images/clients/${l.file}.jpg`}
                alt={l.name}
                fill
                sizes="108px"
                className="object-contain mix-blend-multiply motion-safe:transition-transform duration-500 hover:scale-110"
              />
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
