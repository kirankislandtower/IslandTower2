'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { useLocale, useTranslations } from 'next-intl';
import { EASE, Pill, SERIF } from './ui';
import GrowText from '@/components/page/GrowText';
import FlowLine from '@/components/page/FlowLine';

// The first screen: the film full bleed, the headline centred over it in two
// lines of the light serif (building letter by letter on load), one line of
// explanation and the two actions under it, and a scroll cue at the foot. As
// the page moves and the film draws back, the headline rises and fades, then
// the rest fades, leaving the film.
// Then the frame closes into a rounded card
// in the middle while the ground turns cream and two lines slide in either
// side of it (from the plant ... to the building), flowing lines drawing
// from the words into the card with a drop at their tips, then the page
// releases.
// Share of the track spent on each stage: the photograph, then the card closing
// (the track is 6 screens: the photograph takes the first ~1.5, the card
// closes slowly over the next ~1.35, the words build and the line draws
// over the next ~1.6, then the finished scene holds for half a screen)
const VIDEO_END = 0.31;
const CARD_END = 0.58;
const WORDS_LEFT: [number, number] = [0.42, 0.68];
const WORDS_RIGHT: [number, number] = [0.52, 0.78];
const LINE: [number, number] = [0.58, 0.9];

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));


export default function EvHero({ onQuote }: { onQuote: () => void }) {
  const t = useTranslations('Home2.hero');
  const a = useTranslations('AboutPage');
  const reduce = useReducedMotion();

  // The section is a tall track with the frame pinned inside it. Scrolling
  // through the first part slowly draws the photograph back and lifts it a
  // little (both directions); then the frame closes and the page releases.
  const trackRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  // Play the film only while the banner is on screen
  useEffect(() => {
    const track = trackRef.current;
    const video = videoRef.current;
    if (!track || !video) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) video.play().catch(() => {});
      else video.pause();
    });
    io.observe(track);
    return () => io.disconnect();
  }, []);
  // Which service the film is showing, to name it in the corner: the film
  // runs Dubai, a pipe (district cooling), a plant hall (MEP), road works
  // (infrastructure), then Dubai again; each name changes at the middle of
  // the fade into its shot
  const [shot, setShot] = useState(0);
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const onTime = () => {
      const t = video.currentTime;
      const next = t >= 4 && t < 8 ? 1 : t >= 8 && t < 12 ? 2 : t >= 12 && t < 16 ? 3 : 0;
      setShot((prev) => (prev === next ? prev : next));
    };
    video.addEventListener('timeupdate', onTime);
    return () => video.removeEventListener('timeupdate', onTime);
  }, []);
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ['start start', 'end end'] });
  const photoScale = useTransform(scrollYProgress, [0, VIDEO_END], [1.14, 1.02]);
  const photoY = useTransform(scrollYProgress, [0, VIDEO_END], ['0%', '0%']);

  // How far the card has closed (0 = full screen, 1 = card)
  const close = useTransform(scrollYProgress, (p) => clamp01((p - VIDEO_END) / (CARD_END - VIDEO_END)));
  const [wide, setWide] = useState(true);
  // Phone stage size, to keep the card a landscape 4:3 like on desktop
  const [phone, setPhone] = useState({ w: 393, h: 852 });
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const on = () => {
      setWide(mq.matches);
      setPhone({ w: window.innerWidth, h: Math.max(640, window.innerHeight) });
    };
    on();
    mq.addEventListener('change', on);
    window.addEventListener('resize', on);
    return () => { mq.removeEventListener('change', on); window.removeEventListener('resize', on); };
  }, []);
  const insetX = wide ? 25 : 6;
  // Phones: a wide card (88% across, 4:3) in the middle of the screen, the
  // first words above it and the second below, as on desktop
  const phoneInsetY = Math.min(36, Math.max(20, (1 - (phone.w * 0.88 * 0.75) / phone.h) * 50));
  const insetY = wide ? 22 : phoneInsetY;
  const clip = useTransform(close, (v) => {
    const e = 1 - Math.pow(1 - v, 2);
    return `inset(${e * insetY}% ${e * insetX}% ${e * insetY}% ${e * insetX}% round ${e * 24}px)`;
  });
  const footageScale = useTransform(close, [0, 1], [1, 0.9]);
  const groundColor = useTransform(close, [0, 0.6], ['#1a1a17', '#f4f3ea']);
  const tint = useTransform(close, [0, 0.7], [1, 0]);
  // A soft wash of colour comes up behind the card as it closes
  const wash = useTransform(close, [0.3, 0.9], [0, 1]);
  // The pipe drawing over it stays faint
  const netOpacity = useTransform(close, [0.3, 0.9], [0, wide ? 0.25 : 0.35]);
  const textOpacity = useTransform(close, [0, 0.3], [1, 0]);
  const textEvents = useTransform(close, (v) => (v > 0.25 ? 'none' : 'auto'));
  // The headline rises a little and fades while the footage plays
  const drift = useTransform(scrollYProgress, (p) => clamp01(p / (VIDEO_END * 0.55)));
  const headY = useTransform(drift, (v) => `${-v * 6}vh`);
  const headOpacity = useTransform(drift, [0, 0.8], [1, 0]);
  const sideOpacity = useTransform(scrollYProgress, (p) => 1 - clamp01((p - VIDEO_END * 0.25) / (VIDEO_END * 0.35)));
  // The two lines either side of the card slide in as it closes
  const dir = useLocale() === 'ar' ? -1 : 1; // the start side is on the right in Arabic
  const leftX = useTransform(close, [0.25, 0.95], [(wide ? -220 : -60) * dir, 0]);
  const rightX = useTransform(close, [0.25, 0.95], [(wide ? 220 : 60) * dir, 0]);
  // Pipes from the first line into the card and out of it to the second
  const pipeDraw = useTransform(scrollYProgress, LINE, [0, 1], { clamp: true });
  const mx = (x: number) => (dir === 1 ? x : 100 - x); // mirrored in Arabic
  // One flowing line: from under the first words, down and along beneath the
  // card, then up to the second words (in % of the stage; x mirrored in
  // Arabic). On phones it runs down the side margin past the card.
  const c = (pts: number[]) => {
    const [x1, y1, ...rest] = pts;
    let d = `M${mx(x1)} ${y1}`;
    for (let i = 0; i < rest.length; i += 6) {
      d += ` C${mx(rest[i])} ${rest[i + 1]} ${mx(rest[i + 2])} ${rest[i + 3]} ${mx(rest[i + 4])} ${rest[i + 5]}`;
    }
    return d;
  };
  // Phones: from under the first words, down the side margin, then along
  // beneath the card towards the second words
  const ls = insetY - 4; // just under "From the plant"
  const ly = 100 - insetY + 4.5; // just under the card
  const flow = wide
    ? c([13, 41, 13, 62, 16, 86, 34, 86, 60, 86, 72, 86, 82, 86, 88, 86, 88, 80])
    : c([4, ls, 2.5, ls + (ly - ls) * 0.55, 5, ly, 22, ly, 50, ly, 66, ly, 80, ly]);


  const enter = (delay: number) => ({
    initial: reduce ? { opacity: 0 } : { opacity: 0, y: 20, filter: 'blur(8px)' },
    animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
    transition: { duration: 1, delay, ease: EASE },
  });

  // The headline in two lines: split after the comma when there is one,
  // otherwise at the word nearest the middle
  const title = t('title');
  const comma = title.search(/[,،]\s/);
  let lines: string[];
  if (comma > 0) lines = [title.slice(0, comma + 1), title.slice(comma + 2)];
  else {
    const words = title.split(' ');
    let n = 0, cut = 1;
    for (let i = 0; i < words.length; i++) { n += words[i].length + 1; if (n >= title.length / 2) { cut = i + 1; break; } }
    lines = [words.slice(0, cut).join(' '), words.slice(cut).join(' ')];
  }


  return (
    <section
      ref={trackRef}
      data-section="home"
      className={`relative z-0 w-full ${reduce ? 'h-[100svh] min-h-[640px] bg-[#1a1a17]' : 'h-[600svh]'}`}
    >
      <motion.div
        className="sticky top-0 h-[100svh] min-h-[640px] w-full overflow-hidden text-[#f4f3ea]"
        style={reduce ? undefined : { backgroundColor: groundColor }}
      >
        {/* The colour wash behind the card: soft rose and coral in the brand's
            red on the left, sky blue (from the Burj's sky) top right, a glow of
            the logo red behind the card, fading to cream at the foot */}
        {!reduce && (
          <motion.div
            className="absolute inset-0 pointer-events-none"
            style={{
              opacity: wash,
              background: [
                'linear-gradient(180deg, rgba(244,243,234,0) 70%, #f4f3ea 100%)',
                'radial-gradient(ellipse 45% 42% at 50% 50%, rgba(220,38,38,0.1), rgba(220,38,38,0) 70%)',
                'radial-gradient(ellipse 60% 70% at 88% 12%, rgba(118,168,222,0.38), rgba(118,168,222,0) 70%)',
                'radial-gradient(ellipse 55% 65% at 8% 80%, rgba(238,160,138,0.38), rgba(238,160,138,0) 70%)',
                'radial-gradient(ellipse 50% 50% at 20% 10%, rgba(240,180,166,0.42), rgba(244,196,184,0) 70%)',
              ].join(', '),
            }}
            aria-hidden="true"
          />
        )}

        {/* A faint drawing of a district cooling network over the wash: two
            mains on smooth curves (supply solid, return dashed), branches to
            buildings, valves, and the plants marked in the brand red; fading
            out at the screen's edges */}
        {!reduce && (
          <motion.div
            className="absolute inset-0 pointer-events-none bg-no-repeat bg-cover bg-center"
            style={{
              opacity: netOpacity,
              backgroundImage: 'url(/images/patterns/network.svg)',
              maskImage: 'linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent)',
              WebkitMaskImage: 'linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent)',
            }}
            aria-hidden="true"
          />
        )}

        {/* The photograph, drawn back slowly by the scroll, inside the frame
            that closes into a card */}
        <motion.div className="absolute inset-0 overflow-hidden" style={reduce ? undefined : { clipPath: clip }}>
          <motion.div className="absolute inset-0" style={reduce ? undefined : { scale: footageScale }}>
            <motion.div className="absolute inset-x-0 top-0 -bottom-[5%]" style={reduce ? undefined : { scale: photoScale, y: photoY, transformOrigin: '50% 0%' }}>
              {/* The first frame of the film as a picture, shown straight away
                  and kept on its own when motion is reduced */}
              <Image
                src="/images/hero-poster.jpg"
                alt=""
                fill
                priority
                sizes="100vw"
                className="object-cover"
              />
              {/* The film: Dubai, a pipe going into the ground, a joint being
                  welded, a plant room, and Dubai again at night. Muted, looped,
                  a lighter cut on phones; paused once the banner is passed */}
              {!reduce && (
                <video
                  ref={videoRef}
                  className="absolute inset-0 h-full w-full object-cover"
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="auto"
                  poster="/images/hero-poster.jpg"
                  aria-hidden="true"
                >
                  <source src="/videos/hero-720.mp4" type="video/mp4" media="(max-width: 767px)" />
                  <source src="/videos/hero-1080.mp4" type="video/mp4" />
                </video>
              )}
            </motion.div>
          </motion.div>
          <motion.div className="absolute inset-0 bg-[#1a1a17]/20" style={reduce ? undefined : { opacity: tint }} aria-hidden="true" />
        </motion.div>

        {/* Two lines set large either side of the card as it closes (above
            and below it on phones): from the plant ... to the building */}
        {!reduce && (
          <>
            <motion.p
              className={`${SERIF} absolute text-[#1a1a17] pointer-events-none start-[16px] top-[11%] text-[12vw] md:start-[3%] md:top-[24%] md:w-[20vw] md:text-[clamp(44px,5.4vw,96px)] leading-[0.95]`}
              style={{ x: leftX, top: wide ? undefined : `${insetY - 11}%` }}
              aria-hidden="true"
            >
              <ScrubLetters text={t('closeLeft')} progress={scrollYProgress} from={WORDS_LEFT[0]} to={WORDS_LEFT[1]} />
            </motion.p>
            <motion.p
              className={`${SERIF} absolute text-[#1a1a17] pointer-events-none end-[16px] bottom-[15%] text-[12vw] text-end md:end-[3%] md:bottom-[24%] md:w-[20vw] md:text-[clamp(44px,5.4vw,96px)] leading-[0.95]`}
              style={{ x: rightX, bottom: wide ? undefined : `${insetY - 15}%` }}
              aria-hidden="true"
            >
              <ScrubLetters text={t('closeRight')} progress={scrollYProgress} from={WORDS_RIGHT[0]} to={WORDS_RIGHT[1]} />
            </motion.p>
            {/* The line stays drawn as the banner scrolls away */}
            <div className="absolute inset-0 pointer-events-none">
              <FlowLine d={flow} progress={pipeDraw} />
            </div>
          </>
        )}

        {/* A shade so the centred type reads over any frame: darker through
            the middle and at the foot */}
        <motion.div
          className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse 62% 50% at 50% 54%, rgba(16,16,14,0.58) 0%, rgba(16,16,14,0.2) 60%, rgba(16,16,14,0) 85%), linear-gradient(180deg, rgba(16,16,14,0.25) 0%, rgba(16,16,14,0) 28%, rgba(16,16,14,0) 62%, rgba(16,16,14,0.45) 100%)', opacity: reduce ? 1 : textOpacity }}
          aria-hidden="true"
        />

        {/* Headline, one line of explanation and the two actions, centred */}
        <motion.div
          className="relative h-full px-[20px] md:px-8 pt-20 flex flex-col items-center justify-center text-center"
          style={reduce ? undefined : { opacity: textOpacity, pointerEvents: textEvents }}
        >
          <motion.h1
            className={`${SERIF} flex flex-col items-center text-[11.5vw] sm:text-[8.4vw] lg:text-[6.6vw] leading-[0.98] [text-shadow:0_2px_30px_rgba(0,0,0,0.45)]`}
            style={reduce ? undefined : { opacity: headOpacity, y: headY }}
            aria-label={t('title')}
          >
            {lines.map((l, i) => (
              <span key={i} className="block md:whitespace-nowrap" aria-hidden="true">
                <GrowText text={l} onView={false} delay={0.25 + i * 0.25} stagger={0.03} />
              </span>
            ))}
          </motion.h1>

          <motion.div {...enter(1.05)} className="mt-7 md:mt-9 flex flex-col items-center">
            <motion.div style={reduce ? undefined : { opacity: sideOpacity }} className="flex flex-col items-center">
              <p className="text-[15px] md:text-[17px] leading-[1.55] font-medium text-[#f4f3ea] max-w-[52ch] [text-shadow:0_1px_14px_rgba(0,0,0,0.7)]">{t('body')}</p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <Pill href="/projects" variant="accent">{t('primary')}</Pill>
                <Pill onClick={onQuote} variant="ghost-light">{t('secondary')}</Pill>
              </div>
            </motion.div>
          </motion.div>

          {/* The service the film is showing, named in the bottom corner */}
          {!reduce && (
            <motion.div
              className="absolute start-[20px] bottom-6 md:start-8 md:bottom-9 pointer-events-none"
              style={{ opacity: sideOpacity }}
              aria-hidden="true"
            >
              <AnimatePresence mode="wait">
                {shot > 0 && (
                  <motion.span
                    key={shot}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.5, ease: EASE }}
                    className="inline-flex items-center gap-2.5 h-9 px-3.5 rounded-full bg-black/35 backdrop-blur-md border border-white/15 text-[12px] md:text-[13px] font-medium text-[#f4f3ea]"
                  >
                    <span className="w-[6px] h-[6px] rounded-full bg-accent" />
                    <span className="text-[#f4f3ea]/60 tabular-nums" dir="ltr">0{shot} / 03</span>
                    {t(`shot${shot}` as 'shot1')}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.div>
          )}

          {/* Scroll cue, centred at the foot */}
          <motion.div {...enter(1.2)} className="hidden md:flex absolute left-1/2 -translate-x-1/2 bottom-0 flex-col items-center gap-3">
            <motion.div style={reduce ? undefined : { opacity: sideOpacity }} className="flex flex-col items-center gap-3">
              <span className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#f4f3ea]/85">{a('heroScroll')}</span>
              <span className="relative block w-px h-[8svh] bg-[#f4f3ea]/30 overflow-hidden" aria-hidden="true">
                <span className="absolute inset-x-0 top-0 h-1/2 bg-[#f4f3ea] animate-[scrollcue_2.2s_ease-in-out_infinite]" />
              </span>
            </motion.div>
          </motion.div>
        </motion.div>
      </motion.div>
    </section>
  );
}

// A line whose letters build with the scroll: across the given part of the
// progress, each letter in turn goes from faint and thin to full weight and
// settles up into place (back again when scrolling up). Arabic builds word
// by word so its letters stay joined.
function ScrubLetters({ text, progress, from, to }: { text: string; progress: MotionValue<number>; from: number; to: number }) {
  const byWord = /[\u0600-\u06FF]/.test(text);
  const words = text.split(/(\s+)/);
  const count = byWord ? words.filter((w) => w.trim()).length : text.replace(/\s/g, '').length;
  // Each letter takes six steps to build, so the last one finishes at `to`
  const span = (to - from) / Math.max(1, count + 5);
  let k = 0;
  const char = (ch: string, key: string) => {
    const i = k++;
    return <ScrubChar key={key} ch={ch} progress={progress} a={from + i * span} b={from + i * span + span * 6} />;
  };
  return (
    <>
      {words.map((w, wi) =>
        !w.trim() ? (
          <span key={wi}>{w}</span>
        ) : byWord ? (
          char(w, String(wi))
        ) : (
          // Letters of one word stay together so lines only break between words
          <span key={wi} className="inline-block whitespace-nowrap">{Array.from(w).map((ch, ci) => char(ch, `${wi}-${ci}`))}</span>
        ),
      )}
    </>
  );
}

function ScrubChar({ ch, progress, a, b }: { ch: string; progress: MotionValue<number>; a: number; b: number }) {
  // How far this letter has built: 0 before its turn, 1 once built (and it
  // stays solid after that). Invisible until its turn, so nothing shows on
  // the first screen.
  const k = (v: number) => Math.min(1, Math.max(0, (v - a) / (b - a)));
  const opacity = useTransform(progress, (v) => (v < a ? 0 : 0.06 + 0.94 * k(v)));
  const fontWeight = useTransform(progress, (v) => 200 + 180 * k(v));
  const y = useTransform(progress, (v) => `${0.3 * (1 - k(v))}em`);
  return <motion.span className="inline-block" style={{ opacity, fontWeight, y }}>{ch}</motion.span>;
}
