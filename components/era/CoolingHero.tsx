'use client';

import Opening from './Opening';
import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { useTranslations, useLocale } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { afterPaint, whenIdle } from '@/lib/idle';

export default function CoolingHero() {
  const t = useTranslations('Era.hero');
  const arabic = useLocale() === 'ar';
  const canvas = useRef<HTMLCanvasElement>(null);
  const track = useRef<HTMLElement>(null);
  const cooling = useRef<HTMLDivElement>(null);
  const mep = useRef<HTMLDivElement>(null);
  const infrastructure = useRef<HTMLDivElement>(null);
  const backdrop = useRef<HTMLDivElement>(null);
  const interiorPhoto = useRef<HTMLImageElement>(null);
  const cityPhoto = useRef<HTMLImageElement>(null);
  const progress = useRef(0);
  const card = useRef<HTMLAnchorElement>(null);
  const [scene, setScene] = useState<'loading' | 'ready' | 'fallback'>('loading');
  // the live 3D has drawn its first frame and fades in over the still picture
  const [live, setLive] = useState(false);
  // the two later photographs mount once the 3D starts or the visitor scrolls,
  // so they never compete with the first paint
  const [extras, setExtras] = useState(false);
  const [opening, setOpening] = useState(true);
  const dismiss = useCallback(() => setOpening(false), []);
  const fallback = scene === 'fallback';
  // The headline and the hero picture paint first. Only once the intro has
  // gone and the browser is idle does the 3D load and set up (in stages, see
  // CoolingPipes), then fade in.
  useEffect(() => {
    if (opening) return;
    let disposed = false;
    let release: (() => void) | undefined;
    (async () => {
      await afterPaint();
      await whenIdle(1200);
      if (disposed) return;
      const { mountPipes } = await import('./CoolingPipes');
      if (disposed || !canvas.current) return;
      release = mountPipes(canvas.current, () => progress.current, () => { if (!disposed) setLive(true); });
      setScene('ready');
      setExtras(true);
    })().catch(() => {
      if (!disposed) setScene('fallback');
    });
    return () => { disposed = true; release?.(); };
  }, [opening]);
  // The headings follow the scroll from the start; they do not wait for the 3D.
  useEffect(() => {
    if (fallback) return;
    const section = track.current!;
    const panel = canvas.current!.parentElement!;
    const clamp = (v: number) => Math.min(1, Math.max(0, v));
    let last = -1;
    function update() {
      const rect = section.getBoundingClientRect();
      const distance = rect.height - panel.offsetHeight;
      // Hold the first and last compositions before moving on. Keep the
      // headings and models on the same reversible scroll timeline.
      const fraction = distance > 0 ? clamp(-rect.top / distance) : 0;
      const p = clamp((fraction - .06) / .80);
      if (p > 0 && !interiorPhoto.current) setExtras(true);
      // the projects card bows out before the next section's sheet slides over it
      if (card.current) {
        const out = clamp((1 - fraction) / .07);
        card.current.style.opacity = String(out);
        // Keep the link beside the fan, then clear the rotating model.
        if (p !== last) card.current.style.setProperty('--card-drop', (10 * clamp((p - .12) / .16)) + '%');
        card.current.style.visibility = out ? '' : 'hidden';
      }
      if (p === last) return;
      last = p;
      progress.current = p;
      const ducts = clamp((p - .12) / .25);
      const city = clamp((p - .54) / .28);
      if (interiorPhoto.current) interiorPhoto.current.style.opacity = String(ducts);
      if (cityPhoto.current) cityPhoto.current.style.opacity = String(city);
      backdrop.current!.style.transform = `scale(1.07) translateY(${3 - p * 6}%)`;
      cooling.current!.style.transform = `translateY(${-24*clamp(p/.26)}px)`;
      mep.current!.style.translate = `0 ${22*(clamp((.4-p)/.14)-clamp((p-.54)/.14))}px`;
      infrastructure.current!.style.transform = `translateY(${24*clamp((.84-p)/.16)}px)`;
      cooling.current!.style.opacity = String(clamp((.26-p)/.16));
      mep.current!.style.opacity = String(clamp(Math.min(p-.26,.68-p)/.14));
      infrastructure.current!.style.opacity = String(clamp((p-.68)/.16));
    }
    // The sticky banner is the first section. Stop measuring it once
    // the visitor has moved on to the rest of the page.
    const view = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        update();
        window.addEventListener('scroll', update, {passive:true});
      } else {
        window.removeEventListener('scroll', update);
      }
    });
    view.observe(section);
    const resize = new ResizeObserver(update);
    resize.observe(section);
    update();
    return () => {
      view.disconnect();
      resize.disconnect();
      window.removeEventListener('scroll',update);
    };
  }, [fallback, extras]);
  return (
    <section ref={track} data-section="home" data-scene={scene}>
      <noscript><style>{`[data-section=home][data-scene] { height:auto !important; }`}</style></noscript>
      {opening && <Opening onDismiss={dismiss} />}
      <div className="sticky top-0 isolate grid h-screen supports-[height:100dvh]:h-[100dvh] min-h-[440px] place-items-center overflow-hidden bg-[#505055] text-background">
      <div aria-hidden="true" className="absolute inset-0 -z-20 overflow-hidden">
        {/* the photographs carry their muted colour baked in (the *-hero copies), so no live filter */}
        <div ref={backdrop} className="absolute inset-0 [transform:scale(1.07)_translateY(3%)]">
          <Image src="/images/scenes/dubai-hero.webp" alt="" fill priority sizes="(orientation: portrait) 150svh, 107vw" className="object-cover object-[31%_center]" />
          {extras && <>
            <Image ref={interiorPhoto} src="/images/project-illustrations/mep-corridor-interior-hero.webp" alt="" fill sizes="(orientation: portrait) 150svh, 107vw" className="object-cover object-[50%_55%] opacity-0" />
            <Image ref={cityPhoto} src="/images/scenes/daylight-hero.webp" alt="" fill sizes="(orientation: portrait) 150svh, 107vw" className="object-cover opacity-0" />
          </>}
        </div>
      </div>
      {/* the still picture of the 3D; the live canvas fades in over it, then it goes */}
      <div aria-hidden="true" className={`absolute inset-0 -z-10 cooling-preview ${live ? 'opacity-0 motion-safe:transition-opacity motion-safe:delay-700 motion-safe:duration-0' : ''}`} />
      <canvas ref={canvas} aria-hidden="true" className={`absolute inset-0 -z-10 h-full w-full motion-safe:transition-opacity motion-safe:duration-700 ${live ? '' : 'opacity-0'}`} />
      <div aria-hidden="true" className="absolute inset-0 -z-[15] bg-[linear-gradient(180deg,#24272d77,#24272dbc_46%,#24272dba_62%,#24272d70)]">
        <svg viewBox="0 0 1440 840" preserveAspectRatio="xMidYMid slice" className="w-full h-full" fill="none" stroke="#efede4" strokeWidth=".75">
          <g opacity=".22">
            <path d="M-10 627h246l83 83h480l80-80h246l80-80h250M-10 634h243l83 83h486l80-80h246l80-80h247" />
            <path strokeDasharray="8 5 2 5" d="M-10 656h1460M350 568v282M1090 568v282M-10 216h1460M990 0v270"/>
            <path d="M-10 177h214l64 64h244l64-64h526l82 82h270" />
          </g>
          <g opacity=".58">
            <path d="M340 656h20m-10-10v20m730-10h20m-10-10v20M980 216h20m-10-10v20"/>
            <circle cx="350" cy="656" r="5"/><circle cx="1090" cy="656" r="5"/><circle cx="990" cy="216" r="5"/>
          </g>
        </svg>
      </div>
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none bg-[linear-gradient(0deg,rgba(40,41,46,.56),transparent_23%,transparent_84%,rgba(40,41,46,.26))]" />
      <div ref={cooling} className="text-center px-3 [text-shadow:0_3px_24px_#34353a] motion-reduce:!opacity-100">
        <h1 className="font-sans portrait:max-md:ltr:font-serif portrait:max-md:ltr:text-[min(13vw,6.35svh)] font-light uppercase text-[min(9.2vw,8svh)] md:text-[min(7.4vw,12.5svh)] leading-[0.98] tracking-[-0.035em] rtl:tracking-normal rtl:leading-[1.3]">
          <span className="block">{t('l1')}</span>{' '}
          <span className="block">{t('l2')} <span className="portrait:max-md:ltr:block">{t('l3')}</span></span>
        </h1>
        <p className="mx-auto mt-6 portrait:max-md:mt-[1.8svh] portrait:max-md:text-[clamp(10px,2.6vw,12px)] portrait:max-md:tracking-[.16em] max-w-[80vw] text-[10px] md:text-[11px] uppercase tracking-[.23em] leading-relaxed rtl:tracking-normal rtl:text-base text-balance text-muted">{t('sub')}</p>
      </div>
      <div aria-hidden="true" ref={mep} style={{opacity:0}} className="absolute pointer-events-none text-center [text-shadow:0_2px_14px_#34353a] top-[23%] portrait:max-md:top-[29%] landscape:top-1/2 landscape:left-[63%] landscape:-translate-x-1/2 landscape:-translate-y-1/2 motion-reduce:hidden">
        <p className="before:inline-block before:size-1.5 before:rounded-full before:bg-[#ee1b24] before:me-2 before:align-middle text-[11px] text-muted uppercase tracking-[.24em] rtl:tracking-normal">{arabic ? 'الأعمال الكهروميكانيكية' : 'MEP services'}</p>
        <p className="font-serif font-light mt-5 portrait:max-md:mt-[1.5svh] tracking-[.04em] rtl:tracking-normal text-[min(7.7vw,7svh)] leading-tight uppercase">{arabic ? 'داخل المبنى' : 'Inside the building'}</p>
      </div>
      <div aria-hidden="true" ref={infrastructure} style={{opacity:0}} className="absolute pointer-events-none text-center [text-shadow:0_2px_14px_#34353a] top-[22%] portrait:max-md:top-[29%] landscape:top-[12%] motion-reduce:hidden">
        <p className="before:inline-block before:size-1.5 before:rounded-full before:bg-[#ee1b24] before:me-2 before:align-middle text-[11px] text-muted uppercase tracking-[.24em] rtl:tracking-normal">{arabic ? 'البنية التحتية' : 'Infrastructure'}</p>
        <p className="font-serif font-light mt-5 portrait:max-md:mt-[1.5svh] tracking-[.04em] rtl:tracking-normal text-[min(7.7vw,7svh)] leading-tight uppercase">{arabic ? 'عبر المدينة' : 'Across the city'}</p>
      </div>
      <Link ref={card} href="/projects" className="group absolute bottom-9 portrait:bottom-[10%] portrait:max-md:!bottom-[calc(23%_-_var(--card-drop,0%))] portrait:max-md:translate-y-1/2 md:bottom-10 end-6 md:end-28 w-36 portrait:max-md:w-[min(39vw,144px)] md:w-[min(16vw,224px)] aspect-[2.25/1] rounded-lg ring-1 ring-white/30 overflow-hidden focus-ring">
        <Image alt="" src="/images/scenes/al-shindagha-corridor-chilled-water-network.webp" fill sizes="240px" className="object-cover saturate-50 group-hover:saturate-100 motion-safe:transition-[filter,transform] duration-700 group-hover:scale-110" />
        <span className="absolute inset-0 bg-gradient-to-t from-[#34353a] via-[#34353a]/40 to-transparent flex items-end justify-between p-3 max-[370px]:p-2 max-[370px]:tracking-normal text-[10px] md:text-[11px] tracking-[.14em] rtl:tracking-normal uppercase">{t('cta')} <svg aria-hidden="true" viewBox="0 0 20 20" className="w-4 h-4 rtl:-scale-x-100" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M4 16 16 4M5 4h11v11" /></svg></span>
      </Link>
      </div>
    </section>
  );
}
