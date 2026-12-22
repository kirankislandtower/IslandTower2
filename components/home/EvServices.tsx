'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';
import { m as motion, useInView, useMotionValueEvent, useScroll, useTransform, type MotionValue, type Variants } from 'framer-motion';
import { Link } from '@/i18n/navigation';
import { Photo, Rise, useReducedMotion } from '../era/kit';
import { SERIF } from './ui';

const works = [
  { key: 's1', name: 'coolingName', href: '/services#district-cooling', img: '/images/site/district-cooling-welder.webp' },
  { key: 's2', name: 'mepName', href: '/services#mep', img: '/images/site/mep-technician.webp' },
  { key: 's3', name: 'infraName', href: '/industries/infrastructure', img: '/images/site/infrastructure-survey-branded.webp' },
] as const;

const caption: Variants = {
  hidden: { opacity: 0, y: 16 },
  shown: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};

function ServicePhoto({ src }: { src: string }) {
  const frame = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const near = useInView(frame, { once: true, margin: "700px 0px" });
  const { scrollYProgress } = useScroll({ target: frame, offset: ['start end', 'end start'] });
  // Open the frame during entry and keep the subject visible through the centre.
  const clipPath = useTransform(scrollYProgress, [0, 0.31, 0.76, 1], [
    'inset(0% 8% 28% 8%)', 'inset(0% 0% 0% 0%)', 'inset(0% 0% 0% 0%)', 'inset(16% 5% 0% 5%)',
  ]);
  const scale = useTransform(scrollYProgress, [0, 0.45, 1], [1.15, 1.04, 1.08]);
  const y = useTransform(scrollYProgress, [0, 0.5, 1], ['-4%', '0%', '3%']);

  return (
    <motion.div ref={frame} style={reduce ? undefined : { clipPath }}
      className="relative aspect-[4/5] md:aspect-[5/6] md:max-h-[72svh] w-full overflow-hidden">
      <motion.div className="absolute inset-0" style={reduce ? undefined : { y, scale }}>
        {near && <Photo src={src} sizes="(min-width: 768px) 46vw, 100vw"
          className="motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-[1.035]" />}
      </motion.div>
    </motion.div>
  );
}

function Slide({ work, index, progress, active }: {
  work: typeof works[number]; index: number; progress: MotionValue<number>; active: boolean;
}) {
  const t = useTranslations('Home2.services');
  const y = useTransform(progress, [index - 0.88, index - 0.12], ['100%', '0%']);
  const scale = useTransform(progress, [index - 0.88, index, index + 1], [1.1, 1, 1.06]);

  return (
    <motion.div className="absolute inset-0 overflow-hidden bg-muted" style={{ y }} aria-hidden={!active}>
      <motion.div className="absolute inset-0" style={{ scale }}>
        <Photo src={work.img} sizes="42vw" />
      </motion.div>
      <Link href={work.href} tabIndex={active ? 0 : -1}
        className="group absolute inset-0 flex flex-col justify-end p-6 lg:p-9 text-white bg-[linear-gradient(transparent_40%,rgba(20,18,15,.88))] focus-visible:outline-offset-[-4px]">
        <motion.div initial={false} animate={active ? 'shown' : 'hidden'}
          variants={{ shown: { transition: { staggerChildren: 0.07 } } }}>
          <motion.p variants={caption} className="text-xs uppercase tracking-widest">0{index + 1} / 03 · {t(`${work.key}Label`)}</motion.p>
          <motion.h4 variants={caption} className={`${SERIF} mt-3 text-[clamp(26px,2.6vw,48px)] leading-tight rtl:leading-relaxed`}>
            {t(`${work.key}Title`)} <span aria-hidden="true" className="inline-block text-xl font-sans rtl:-scale-x-100">↗</span>
          </motion.h4>
          <motion.p variants={caption} className="mt-2 text-sm lg:text-base">{t(`${work.key}Text`)}</motion.p>
        </motion.div>
      </Link>
    </motion.div>
  );
}

export default function EvServices() {
  const t = useTranslations('Home2.services');
  const who = useTranslations('Home2.intro');
  const hero = useTranslations('Hero');
  const intro = useTranslations('Era.intro');
  const reduce = useReducedMotion();
  const gallery = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [desktop, setDesktop] = useState(false);
  useEffect(() => {
    const media = window.matchMedia('(min-width: 768px) and (min-height: 650px)');
    const update = () => setDesktop(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  const pinned = desktop && !reduce;
  // The anchor positions and wipe distance share the same 112px sticky inset.
  const { scrollYProgress } = useScroll({ target: gallery, offset: pinned
    ? ['start 112px', 'end 112px'] : ['start center', 'end center'] });
  const progress = useTransform(scrollYProgress, v => v * works.length);
  // Leaving the section on a large screen: the photos slip away to their
  // side and the copy to the other, fading, as the next section comes up
  const block = useRef<HTMLElement>(null);
  const side = useLocale() === 'ar' ? -1 : 1;
  const { scrollYProgress: out } = useScroll({ target: block, offset: ['end 62%', 'end 12%'] });
  const toStart = useTransform(out, [0, 1], ['0vw', `${-14 * side}vw`]);
  const toEnd = useTransform(out, [0, 1], ['0vw', `${14 * side}vw`]);
  const leave = useTransform(out, [0.2, 1], [1, 0]);
  const away = (x: MotionValue<string>) => (pinned ? { x, opacity: leave } : undefined);
  useMotionValueEvent(progress, 'change', value => {
    setActive(Math.min(works.length - 1, pinned ? Math.round(value) : Math.floor(value)));
  });

  return (
    <section ref={block} data-section="services" className="relative mt-10 mb-16 grid md:grid-cols-12 gap-x-8 gap-y-6 items-start">
      <motion.aside style={away(toEnd)} className="md:col-start-8 md:col-span-5 md:row-start-1 md:sticky md:top-28 lg:ps-5">
        <Rise y={14}><h3 className="text-xs uppercase tracking-widest">{who('label')}</h3></Rise>
        <Rise as="p" delay={0.07} className="mt-4 text-[clamp(17px,1.55vw,25px)] leading-[1.35] rtl:leading-relaxed">{who('text')}</Rise>
        <Rise delay={0.14} y={14} className="flex flex-wrap items-center gap-4 mt-5">
          {['empower', 'emicool', 'emaar', 'rta'].map(mark => (
            <Image key={mark} src={`/images/clients/${mark}.jpg`} alt="" width={56} height={44}
              className="h-11 w-14 object-contain mix-blend-multiply" />
          ))}
        </Rise>
        <Rise as="p" delay={0.19} y={12} className="mt-2 text-sm text-muted-foreground">{who('trusted')}</Rise>
        <Rise delay={0.22} y={12}><h3 className="mt-8 mb-3 text-xs uppercase tracking-widest">{t('title')}</h3></Rise>
        <ol className="hidden md:block border-b border-foreground/15">
          {works.map((work, i) => (
            <Rise as="li" key={work.key} delay={0.25 + i * 0.06} y={12}>
              <a href={`#work-${work.key}`} aria-current={active === i ? 'step' : undefined}
                className={`group relative flex items-center gap-4 py-3 border-t border-foreground/15 focus-ring transition-colors duration-500 motion-reduce:transition-none ${active === i ? 'text-foreground' : 'text-foreground/60 hover:text-foreground'}`}>
                <span className="text-xs tabular-nums">0{i + 1}</span>
                <span className={`${SERIF} text-[clamp(24px,2.6vw,48px)] leading-tight rtl:leading-relaxed motion-safe:transition-transform duration-500 ease-out ${active === i ? 'motion-safe:translate-x-2 rtl:motion-safe:-translate-x-2' : ''}`}>{hero(work.name)}</span>
                <span aria-hidden="true" className={`ms-auto shrink-0 w-2 h-2 rounded-full bg-accent transition-transform duration-500 ease-out motion-reduce:transition-none ${active === i ? 'scale-100' : 'scale-0 group-hover:scale-75'}`} />
              </a>
            </Rise>
          ))}
        </ol>
      </motion.aside>

      <motion.div ref={gallery} style={away(toStart)} className={`relative md:col-start-1 md:col-span-7 md:row-start-1 ${pinned ? 'h-[225svh]' : 'grid auto-rows-fr'}`}>
        {pinned ? (
          <>
            {works.map((work, i) => (
              <div key={work.key} id={`work-${work.key}`} className="absolute scroll-mt-28" style={{ top: `${i * 75}svh` }} />
            ))}
            <div className="sticky top-28 h-[75svh]">
              <div className="relative h-full overflow-hidden">
                {works.map((work, i) => (
                  <Slide key={work.key} work={work} index={i} progress={progress} active={active === i} />
                ))}
              </div>
            </div>
          </>
        ) : works.map((work, i) => (
          <article id={`work-${work.key}`} key={work.key} className="scroll-mt-28 pb-12 md:pb-16">
            <Link href={work.href} className="group block focus-ring">
              <ServicePhoto src={work.img} />
              <motion.div key={reduce ? "static" : "animated"} initial={reduce ? false : 'hidden'} animate={reduce ? 'shown' : undefined}
                whileInView="shown" viewport={{ amount: 'some' }}
                variants={{ shown: { transition: { staggerChildren: reduce ? 0 : 0.075 } } }}>
                <motion.div variants={reduce ? undefined : caption} className="mt-4 flex items-center gap-3 text-xs uppercase tracking-widest text-muted-foreground">
                  <span>0{i + 1} / 03</span><span>{t(`${work.key}Label`)}</span>
                </motion.div>
                <motion.h4 variants={reduce ? undefined : caption} className={`${SERIF} mt-2 flex justify-between gap-3 text-3xl leading-tight rtl:leading-relaxed`}>
                  {t(`${work.key}Title`)}
                  <span aria-hidden="true" className="font-sans text-xl rtl:-scale-x-100">↗</span>
                </motion.h4>
                <motion.p variants={reduce ? undefined : caption} className="mt-2 text-base text-muted-foreground">{t(`${work.key}Text`)}</motion.p>
              </motion.div>
            </Link>
            {i === 0 && <Rise as="p" delay={0.18} y={14} className="mt-2 text-sm text-muted-foreground">{intro('text')}</Rise>}
          </article>
        ))}
      </motion.div>
      {pinned && <motion.p style={away(toStart)} className="md:col-start-1 md:col-span-7 text-sm text-muted-foreground">{intro('text')}</motion.p>}
    </section>
  );
}
