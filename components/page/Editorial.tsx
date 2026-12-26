'use client';

import Image from 'next/image';
import localFont from 'next/font/local';
import { useLocale, useTranslations } from 'next-intl';
import { m, useScroll, useTransform } from 'framer-motion';
import { useRef, type MouseEvent } from 'react';
import { useReducedMotion } from '../era/kit';
import styles from './editorial.module.css';

export const signature = localFont({src:'../../app/fonts/PinyonScript.woff2', variable:'--signature', preload:false});

// Only accent a phrase if it still occurs in the translated heading.
export function DisplayTitle({text, phrase}: {text:string; phrase:string}) {
  const locale = useLocale();
  const at = text.toLowerCase().indexOf(phrase.toLowerCase());
  if (locale !== 'en' || at < 0) return <>{text}</>;
  return <>{text.slice(0,at)}<em className={`${signature.variable} ${styles.script}`}>{text.slice(at,at+phrase.length)}</em>{text.slice(at+phrase.length)}</>;
}

export function PhotoPair({image, detail}: {image:string; detail:string}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const {scrollYProgress:p} = useScroll({target:ref,offset:['start start','end start']});
  const y = useTransform(p,[0,1],['0%','-32%']);
  const scale = useTransform(p,[0,1],[1,1.14]);
  return <div ref={ref} className={styles.pair} aria-hidden="true">
    <div className={styles.mainFrame}>
      <m.div className="absolute inset-0" style={reduce ? undefined : {scale}}>
        <Image src={image} alt="" fill priority sizes="(min-width:1024px) 46vw, 90vw" className="object-cover"/>
      </m.div>
    </div>
    <m.div className={styles.detail} style={reduce ? undefined : {y}}>
      <Image src={detail} alt="" fill priority sizes="(min-width:1024px) 16vw, 32vw" className="object-cover"/>
    </m.div>
  </div>;
}

const disciplines = [
  ['district-cooling','s1Title','pipe-installation'],
  ['mep','s2Title','modular-mep'],
  ['infrastructure','s3Title','trench-inspection'],
] as const;

// Take the destination from the real viewport, even if smooth scrolling
// is catching up with a touch gesture when a visitor taps a photo.
function visitDiscipline(event: MouseEvent<HTMLAnchorElement>) {
  const lenis = window.__lenis;
  const hash = event.currentTarget.hash;
  const target = document.getElementById(hash.slice(1));
  if (!lenis || !target || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  event.stopPropagation(); // Avoid a second scroll from the global Lenis anchor handler.
  if (location.hash !== hash) history.pushState(history.state, '', hash);
  const destination = () => window.scrollY + target.getBoundingClientRect().top - 90;
  lenis.scrollTo(destination(), {
    onComplete() {
      if (!target.isConnected || location.hash !== hash) return;
      // Account for any layout changes while crossing the district story.
      if (Math.abs(destination() - window.scrollY) > 2) {
        lenis.scrollTo(destination(), { immediate: true });
      }
      target.focus({ preventScroll: true });
    },
  });
}

export function DisciplineLinks() {
  const t = useTranslations('Home2.services');
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const {scrollYProgress:p} = useScroll({target:ref,offset:['start end','end start']});
  const side = useTransform(p,[0,.5,1],['12%','0%','-8%']);
  const center = useTransform(p,[0,.5,1],['-8%','0%','10%']);
  return <div ref={ref} className={styles.disciplines}>
    {disciplines.map(([id,key,photo],i)=><m.a key={id} href={'#'+id} onClick={visitDiscipline}
      style={reduce ? undefined : {y:i===1?center:side}} className="focus-ring">
      <div><Image src={'/images/scenes/'+photo+'.webp'} alt="" fill sizes="(min-width:768px) 32vw, 38vw" className="object-cover"/></div>
      <span dir="ltr">0{i+1}</span>
      <h3>{t(key)} <span aria-hidden="true">↘</span></h3>
    </m.a>)}
  </div>;
}
