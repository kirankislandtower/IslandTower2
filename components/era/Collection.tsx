'use client';

import { useRef, useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import localFont from 'next/font/local';
import { m, useInView, useMotionValueEvent, useScroll, useTransform } from 'framer-motion';
import { useLocale, useTranslations } from 'next-intl';
import LetterheadSwoosh from '@/components/page/LetterheadSwoosh';
import SoftForm from '@/components/page/SoftForm';
import { Link } from '@/i18n/navigation';
import { useReducedMotion } from './kit';
import s from './collection.module.css';

const script = localFont({ src: '../../app/fonts/PinyonScript.woff2', variable: '--signature', preload: false });

function Picture({ file, sizes = '100vw' }: {file: string; sizes?: string}) {
  return <Image alt="" src={'/images/' + file} fill sizes={sizes} className="object-cover" />;
}

function More({href, children}: {href:string; children:React.ReactNode}) {
  return <Link href={href} className={s.more}>{children}<span aria-hidden="true">↗</span></Link>;
}

export function Introduction() {
  const t = useTranslations();
  const ar = useLocale() === 'ar';
  const reduce = useReducedMotion();
  const gallery = useRef<HTMLDivElement>(null);
  const {scrollYProgress} = useScroll({target:gallery, offset:['start end','end 85%']});
  const scale = useTransform(scrollYProgress,[0,.51,.94],[.44,.51,1]);
  const side = useTransform(scrollYProgress,[0,.51,1],[0,1,30]);
  const left = useTransform(side,v=>`-${v}vw`);
  const right = useTransform(side,v=>`${v}vw`);
  const opacity = useTransform(scrollYProgress,[.72,.98],[0,1]);
  return <section data-section="who" className={`${script.variable} ${s.intro}`}>
    <SoftForm variant="sweep" side="right" className={s.introForm} />
    <div className={s.center}>
      <p className={s.label}>{t('Home2.intro.label')}</p>
      <h2 data-fade={ar ? "text" : "lines"} className={s.title}>{ar ? t('Era.intro.title') : <><span className="block">The network </span><span className="block">behind the <em>skyline</em></span></>}</h2>
    </div>
    <div className={s.triptych} ref={gallery}>
      <m.div style={reduce ? undefined : {x:left}}><Picture file="scenes/pipe-installation.webp" sizes="25vw"/></m.div>
      <m.div style={reduce ? undefined : {x:right}}><Picture file="scenes/plant.webp" sizes="25vw"/></m.div>
      <m.div className={s.window} style={reduce ? undefined : {scale}}>
        <Picture file="site/dubai-office-view.webp"/>
        <m.p style={reduce ? undefined : {opacity}}>{t('Home2.hero.place')}<br/>{t('Home2.hero.est')}</m.p>
      </m.div>
    </div>
    <div className={s.story}>
      <h3 data-fade={ar ? "text" : "lines"} className={s.title}>{ar ? t('Era.through.title') : <><span className="block">From the first </span><span className="block">trench to the </span><span className="block">last <em>connection.</em></span></>}</h3>
      <div data-fade="photo" data-fade-delay=".12" className={s.large}><Picture file="home/cooling-engineers-v2.webp" sizes="(max-width:760px) 85vw, 50vw"/></div>
      <div data-fade="photo" data-fade-delay=".06" className={s.small}><Picture file="scenes/engineering-plans.webp" sizes="28vw"/></div>
      <div data-fade="text" data-fade-delay=".16" className={s.copy}><p>{t('Home2.intro.text')}</p><More href="/about">{t('Home2.closing.about')}</More></div>
    </div>
  </section>;
}

const services = [
  ['s1','district-cooling','site/district-cooling-welder.webp'],
  ['s2','mep','site/mep-technician.webp'],
  ['s3','infrastructure','site/infrastructure-survey-branded.webp']
] as const;

export function ServiceCollection() {
  const t = useTranslations();
  const rtl = useLocale() === 'ar';
  const ref = useRef<HTMLElement>(null);
  const {scrollYProgress:p} = useScroll({target:ref,offset:['start start','end end']});
  const index = useTransform(p,[0,.12,.45,.55,.88,1],[0,0,1,1,2,2]);
  const x = useTransform(index,i=>`${i*(rtl?1:-1)*59}vw`);
  const first = useTransform(index,[.12,.52],[1,0]);
  const second = useTransform(index,[.48,.88,1.12,1.52],[0,1,1,0]);
  const third = useTransform(index,[1.48,1.88],[0,1]);
  const captions = [first, second, third];
  return <section ref={ref} data-section="services" className={`${script.variable} ${s.services}`}>
    <div className={s.stage} data-arrive="">
      <h2 data-fade="text" className={s.title}>{rtl ? t('Home2.services.title') : <><em>What</em> we do</>}</h2>
      <m.div className={s.strip} style={{x}}>
        {services.map(([key,slug,file],i)=>
          <Link key={key} id={'work-'+key} href={'/services#'+slug} className={s.service}
            onFocus={event=>{
              const el=ref.current;
              if(el && event.target.matches(':focus-visible') && getComputedStyle(el.firstElementChild!).position==='sticky'){
                window.scrollBy({top:el.getBoundingClientRect().top+i*(el.offsetHeight-el.firstElementChild!.clientHeight)/2, behavior:'instant'});
              }
            }}>
            <div data-fade="photo"><Picture file={file} sizes="(max-width:960px) 100vw, 60vw"/></div>
            <m.div className={s.caption} style={{opacity:captions[i]}}>
            <span data-fade="mobile" className={s.label}>0{i+1} &nbsp; / &nbsp; {t('Home2.services.'+key+'Label')}</span>
            <h3 data-fade="mobile">{t('Home2.services.'+key+'Title')} <span aria-hidden="true">↗</span></h3>
            <p data-fade="mobile">{t('Home2.services.'+key+'Text')}</p>
            </m.div>
          </Link>)}
      </m.div>
    </div>
  </section>;
}

export function Fieldwork() {
  const t = useTranslations();
  const rtl = useLocale() === 'ar';
  const ref = useRef<HTMLElement>(null);
  const {scrollYProgress:p} = useScroll({target:ref,offset:['start start','end end']});
  const x = useTransform(p,[0,.05,.48,.52,.95,1],[0,0,100,100,200,200].map(v=>`${rtl?v:-v}vw`));
  return <section id="approach" data-section="approach" ref={ref} className={`${script.variable} ${s.journal}`}>
    <div className={s.stage} data-arrive="">
      <m.div className={s.pages} style={{x}}>
        <article>
          <h2 data-fade="mobile" className={s.title}>{rtl ? t('Home2.approach.title') : <><em>One team</em> from the plant<br/>to the building</>}</h2>
          <div data-fade="photo" className={s.image}><Picture file="scenes/tecom-a-and-b-tablet-and-site.webp" sizes="65vw"/></div>
          <div className={s.copy}><span data-fade="mobile" className={s.label}>{t('Home2.approach.label')}</span><p data-fade="mobile">{t('Home2.approach.body')}</p>
          <p data-fade="mobile">{t('Home2.approach.f1Text')}</p></div>
        </article>
        <article data-section="deliver">
          <div className={s.photos}>{['home/chilled-water-route.webp','scenes/flushing.webp','home/maintenance-inspection.webp'].map(file=><div key={file} data-fade="mobile"><Picture file={file} sizes="26vw"/></div>)}</div>
          <h2 data-fade="mobile" className={s.title}>{rtl ? t('Home2.deliver.title') : <>Built right,<em>the first time</em></>}</h2>
          <div className={s.details}>{[1,2,3,4].map(i=><div key={i}><h3 data-fade="mobile">{t('Home2.deliver.i'+i+'Title')}</h3><p data-fade="mobile">{t('Home2.deliver.i'+i+'Text')}</p></div>)}</div>
        </article>
        <article data-section="safety">
          <div data-fade="photo" className={s.image}><Picture file="home/site-walk-crew.jpg" sizes="65vw"/></div>
          <div className={s.copy}>
            <span data-fade="mobile" className={s.label}>{t('Home2.safety.label')}</span>
            <h2 data-fade="mobile" className={s.title}>{t('Home2.safety.title')}</h2>
            <p data-fade="mobile">{t('Home2.safety.p1')}</p><p data-fade="mobile">{t('Home2.approach.f2Title')}</p>
          </div>
        </article>
      </m.div>
    </div>
  </section>;
}

export function Leadership() {
  const t = useTranslations('AboutPage');
  return <section data-section="leadership" className={`${script.variable} ${s.leader}`}>
    {/* the letterhead's swooshes, faint, top right and bottom left as on the company letter */}
    <LetterheadSwoosh className={s.swooshTop} />
    <LetterheadSwoosh bottom className={s.swooshBottom} />
    <div data-fade="photo" className={s.portrait}><Picture file="team/sasikumar-chairman-bw.png" sizes="(max-width:760px) 82vw, 42vw"/></div>
    <div>
      <p className={s.label}>{t('leadershipEyebrow')}</p>
      <blockquote className={s.title}>“{t('chairmanMotto')}”</blockquote>
      <p>{t('chairmanName')}</p><p>{t('chairmanTitle')}</p>
      <More href="/about">{t('storyEyebrow')}</More>
    </div>
  </section>;
}

// The first five frames follow the installation sequence. The rest complete
// the far side of the cylinder and can use smaller responsive sources.
const frames = [
  'pipe-installation', 'single-valve-chamber', 'flushing', 'connection', 'plant',
  'welding', 'engineering-plans', 'trench-inspection', 'pipe-alignment',
  'pump', 'switchgear', 'modular-mep', 'pipe-joint-sealing', 'power-cabling',
  'tecom-a-and-b-tablet-and-site', 'mains',
];
const wideStops = [.23, .365, .5, .635, .77];
const portraitStops = [.04, .27, .5, .73, .96];
const portraitQuery = '(orientation: portrait)';
function watchOrientation(update: () => void) {
  const query = window.matchMedia(portraitQuery);
  query.addEventListener('change', update);
  return () => query.removeEventListener('change', update);
}
const isPortrait = () => window.matchMedia(portraitQuery).matches;
const serverPortrait = () => false;

export function EraSite() {
  const t = useTranslations('Era.site');
  const safety = useTranslations('Home2.safety');
  const ref = useRef<HTMLElement>(null);
  const rtl = useLocale() === 'ar';
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const portrait = useSyncExternalStore(watchOrientation, isPortrait, serverPortrait);
  const stops = portrait ? portraitStops : wideStops;
  // Load even off-axis frames before they turn into view.
  const near = useInView(ref, {once:true, margin:'1200px 0px'});
  const {scrollYProgress: p} = useScroll({target:ref, offset:['start start','end end']});
  const position = useTransform(p, [0, ...stops, 1], portrait ? [0, 0, 1, 2, 3, 4, 4] : [-1.15, 0, 1, 2, 3, 4, 5.15]);
  useMotionValueEvent(position, 'change', value => {
    if (!reduce) setActive(Math.max(0, Math.min(stops.length-1, Math.round(value))));
  });

  const direction = rtl ? -1 : 1;
  const turn = 360 / frames.length;
  const spin = useTransform(position, v => `rotateY(${v * turn * direction}deg)`);
  const tilt = useTransform(p, [0,.25,.48,.72,1], [-28,-4,14,2,-18].map(v=>v*direction));
  const y = useTransform(p, [0,.25,.5,.75,1], ['49svh','6svh','0svh','-5svh','-48svh']);
  const scale = useTransform(p,[0,.25,.55,.8,1],[.82,.94,1.06,1.12,.94]);
  // On phones keep the photo and controls in view while the copy changes above them.
  const compact = portrait && !reduce;
  const bank = useTransform(p,[0,.5,1],[-5 * direction, 0, 5 * direction]);
  const intro = useTransform(p,[0,.26],['0svh','-46svh']);
  const outro = useTransform(p,[.74,1],['46svh','0svh']);
  const opacity = useTransform(p,[.14,.23,.77,.86],[0,1,1,0]);
  const pointerEvents = useTransform(p, v => v <= .14 || v >= .86 ? 'none' as const : 'auto' as const);

  function select(index:number) {
    if (reduce) return setActive(index);
    const section = ref.current;
    if (!section) return;
    const travel = section.offsetHeight - section.children[0].clientHeight;
    const top = window.scrollY + section.getBoundingClientRect().top + stops[index]*travel;
    if (window.__lenis) window.__lenis.scrollTo(top, {duration:.85});
    else window.scrollTo({top, behavior:'smooth'});
  }

  return (
    <section ref={ref} id="on-site" data-section="site" aria-label={t('title')}
      className={`${script.variable} ${s.site}`}>
      <div key={reduce ? "still" : portrait ? "portrait" : "wide"} className={s.theatre} data-arrive="">
        {compact ? (
          <p key={active < 3 ? 'start' : 'finish'} className={s.prologue}>
            {active < 3 ? t('text') : safety('p2')}
          </p>
        ) : (
          <m.p className={s.prologue} style={reduce ? undefined : {y:intro}}>{t('text')}</m.p>
        )}
        {reduce ? (
          <div className={s.still}><Picture file={`scenes/${frames[active]}.webp`}/></div>
        ) : (
          <m.div aria-hidden="true" className={s.orbit} style={portrait ? {y:0, rotate:bank, scale:1} : {y, rotate:tilt, scale}}>
            <div className={s.depth}>
              <m.div className={s.ring} style={{transform:spin}}>
                {near && frames.map((file,i) => (
                  <div key={file} className={s.panel}
                    style={{transform:`rotateY(${-i*turn*direction}deg) translateZ(var(--radius))`}}>
                    <Image src={`/images/scenes/${file}.webp`} alt="" fill
                      loading={i < stops.length ? 'eager' : 'lazy'}
                      unoptimized={i < stops.length || (!compact && (i === stops.length || i === frames.length-1))}
                      sizes="(max-width:760px) 28vw, 15vw"/>
                  </div>
                ))}
              </m.div>
            </div>
          </m.div>
        )}
        <m.div className={s.legend} style={reduce || portrait ? {opacity:1} : {opacity}}>
          <h2 id="site-title">{t('title')}</h2>
          <p>{t('sub')}</p>
          <m.div className={s.steps} style={reduce || portrait ? {pointerEvents:'auto'} : {pointerEvents}}>
            {stops.map((_,i) => <button key={i} type="button" onClick={()=>select(i)}
              aria-label={t('i'+(i+1))} aria-pressed={active===i}/>)}
          </m.div>
          <span key={active} className={s.stepCaption}>{t('i'+(active+1))}</span>
        </m.div>
        {!compact && <m.p className={s.epilogue} style={reduce ? undefined : {y:outro}}>{safety('p2')}</m.p>}
      </div>
    </section>
  );
}
