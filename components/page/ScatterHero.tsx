'use client';

import { useWideViewport } from './Parallax';

import { DisplayTitle } from './Editorial';
import styles from './FilmControl.module.css';
import flow from '../era/flow.module.css';
import { useRef, useState, useEffect } from 'react';
import { m as motion, useScroll, useTransform } from 'framer-motion';
import Image from 'next/image';
import { Label } from '@/components/home/ui';
import { FRAME, useReducedMotion } from '@/components/era/kit';

export default function ScatterHero({
  label, title, line, linkLabel, linkHref, startPaused = false, playbackLabels, video, phoneVideo, poster, portraitPoster, avif = false, image, imagePosition = 'center', compact = false, headingClassName, hideTitle = false, fullBleed = false,
}: { label: string; title: string; line?: string; linkLabel?: string; linkHref?: string; startPaused?: boolean; playbackLabels?: { play: string; pause: string; duration: string }; video?: string;
  // a smaller cut of the film for phones
  phoneVideo?: string; poster?: string; portraitPoster?: string;
  // the posters also exist as .avif beside the originals: lighter, same look
  avif?: boolean; image?: string; imagePosition?: string; compact?: boolean; headingClassName?: string;
  // keep the h1 for readers and search, but show only the film
  hideTitle?: boolean;
  // edge to edge: no inset frame or rounded corners, lighter shade
  fullBleed?: boolean }) {
  const toAvif = (src: string) => src.replace(/\.\w+$/, '.avif');
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const film = useRef<HTMLVideoElement>(null);
  const progress = useRef<SVGCircleElement>(null);
  const controlled = Boolean(playbackLabels);
  const [paused, setPaused] = useState(startPaused);
  useEffect(() => {
    const player = film.current;
    if (!player || (reduce && !startPaused)) return;
    // Keep the full-resolution poster visible while the first frame buffers.
    const cover = ref.current?.querySelector('img');
    let active = true;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !paused) {
        player.play().catch((error) => {
          if (active && error.name !== 'AbortError') setPaused(true);
        });
      } else {
        player.pause();
      }
    });
    function observe() {
      if (!active || !player) return;
      if (portraitPoster && cover?.naturalWidth) player.poster = cover.currentSrc;
      observer.observe(player);
    }
    // the section, not the film: the film drifts with the parallax
    const section = controlled ? ref.current : null;
    const watcher = section ? new IntersectionObserver(([entry]) => {
      if (!paused && entry.intersectionRatio < 0.5) {
        player.pause();
        setPaused(true);
      }
    }, { threshold: [0, 0.5] }) : null;
    if (section && watcher) watcher.observe(section);
    if (cover && !cover.complete && !controlled) {
      cover.decode().then(observe, observe);
    } else {
      observe();
    }
    return () => {
      active = false;
      observer.disconnect();
      watcher?.disconnect();
    };
  }, [paused, reduce, video, startPaused, controlled, portraitPoster]);
  const wide = useWideViewport();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['0%', wide ? '46%' : '20%']);
  const scale = useTransform(scrollYProgress, [0, 1], [1, wide ? 1.08 : 1.03]);
  const lift = useTransform(scrollYProgress, [0, 1], [0, wide ? -82 : -26]);

  return (
    <section ref={ref} className="bg-foreground">
      <div className="relative isolate overflow-clip bg-foreground text-white">
        <motion.div className="absolute inset-0 -z-20" style={reduce ? undefined : { y, scale }}>
          {portraitPoster && poster ? (
            <picture>
              {avif && <source media="(max-width: 767px) and (max-aspect-ratio: 3/4)" type="image/avif" srcSet={toAvif(portraitPoster)} />}
              <source media="(max-width: 767px) and (max-aspect-ratio: 3/4)" srcSet={portraitPoster} />
              {avif && <source type="image/avif" srcSet={toAvif(poster)} />}
              <img src={poster} alt="" fetchPriority="high" className="absolute inset-0 w-full h-full object-cover" />
            </picture>
          ) : (image || poster) && (
            <Image src={(image || poster) as string} alt="" fill priority unoptimized={!!video} sizes="100vw" className="object-cover" style={{ objectPosition: imagePosition }} />
          )}
          {video && (!reduce || (controlled && startPaused)) && (
            <video ref={film} onTimeUpdate={({ currentTarget }) => {
              if (progress.current && currentTarget.duration) {
                progress.current.style.strokeDashoffset = String(1 - currentTarget.currentTime / currentTarget.duration);
              }
            }} muted loop playsInline preload="none" poster={portraitPoster ? undefined : poster || image}
              onPlaying={event => { event.currentTarget.style.opacity = '1'; }}
              className="absolute inset-0 w-full h-full object-cover opacity-0 motion-safe:transition-opacity duration-500" aria-hidden="true">
              {phoneVideo && <source src={phoneVideo} media="(max-width: 767px)" type="video/mp4" />}
              <source src={video} type="video/mp4" />
            </video>
          )}
        </motion.div>
        <div className={`absolute inset-0 -z-10 bg-gradient-to-t ${fullBleed && !paused ? 'from-black/30 via-transparent to-transparent' : 'from-black/85 via-black/35 to-black/20'}`} />
        <div className={`${FRAME} min-h-[100svh] supports-[height:100dvh]:min-h-[100dvh] flex flex-col justify-center pt-32 ${controlled ? 'pb-28 md:pb-[max(7rem,13svh)]' : 'pb-10 md:pb-14 gap-10 md:gap-[5svh]'}`}>
          <motion.div className={`flex flex-1 flex-col items-center justify-center text-center motion-safe:transition-opacity duration-500 ${controlled && !paused ? 'opacity-0' : ''}`} style={reduce ? undefined : { y: lift }}>
            <Label light>{label}</Label>
            <h1 className={hideTitle ? 'sr-only' : `mt-6 type-display uppercase leading-[1.01] rtl:leading-[1.3] ${headingClassName ?? (compact ? 'text-[9vw] md:text-[min(7.6vw,12svh)]' : 'text-[12.7vw] md:text-[min(9vw,12svh)] md:rtl:text-[min(10vw,12svh)]')}`}>
              {title.split('|').map((part, i, parts) => (
                <span key={i} className={`block ${flow.heading}`}>
                  {i === 0 ? <DisplayTitle text={part.trim().replace(/^[a-z]/, c => c.toUpperCase())} phrase={part.trim()} /> : part.trim()}
                  {i < parts.length - 1 && ' '}
                </span>
              ))}
            </h1>
          </motion.div>
          {playbackLabels && video ? (
            <div className={styles.dock}>
              <button type="button" onClick={() => setPaused(!paused)}
                className="group flex items-center gap-3 whitespace-nowrap rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground">
                <span className="relative grid size-11 place-items-center md:size-14">
                  <svg aria-hidden="true" viewBox="0 0 56 56" className="absolute inset-0 size-full -rotate-90" fill="none" stroke="currentColor">
                    <circle cx="28" cy="28" r="27" opacity=".2" />
                    <circle ref={progress} cx="28" cy="28" r="27" pathLength="1" strokeDasharray="1" strokeDashoffset="1" strokeWidth="2" />
                  </svg>
                  <span className="grid size-9 place-items-center rounded-full bg-foreground text-white motion-safe:transition-transform motion-safe:group-hover:scale-110 md:size-11">
                    <svg aria-hidden="true" viewBox="0 0 20 20" width="18" height="18" fill="currentColor">
                      <path d={paused ? 'M5 3v14l12-7z' : 'M5 3h3v14H5zM12 3h3v14h-3z'} />
                    </svg>
                  </span>
                </span>
                <span className="type-action">{paused ? playbackLabels.play : playbackLabels.pause}</span>
                <span dir="ltr" className="hidden min-[400px]:inline border-s border-foreground/25 ps-3 text-xs tabular-nums text-muted-foreground">{playbackLabels.duration}</span>
              </button>
            </div>
          ) : (
            <div className="flex flex-col-reverse gap-6 md:flex-row md:items-center justify-between relative pt-6">
              <span aria-hidden="true" className={`absolute inset-x-0 top-0 h-px bg-white/45 ${flow.rule}`} />
              <div className="flex items-center gap-5 empty:hidden md:empty:flex">
                {linkHref && linkLabel && (
                  <a href={linkHref} className="group inline-flex w-fit items-center gap-4 type-action focus-ring">
                    <span aria-hidden="true" className="grid place-items-center size-12 rounded-full border border-white/60 group-hover:bg-white group-hover:text-black transition-colors">
                      <svg className="motion-safe:transition-transform group-hover:translate-y-1 group-focus-visible:translate-y-1" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M10 2v15m-6-6 6 6 6-6"/></svg>
                    </span>
                    {linkLabel}
                  </a>
                )}
              </div>
              {line && <p className="max-w-[43ch] md:me-14 text-base md:text-xl leading-snug text-pretty">{line}</p>}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
