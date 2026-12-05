'use client';

import { useRef, useState } from 'react';
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { Label } from '@/components/home/ui';
import GrowText, { LIGHT } from '@/components/page/GrowText';

type Step = { title: string; text: string };

// How district cooling works, told with the scroll. The section holds still
// while four steps play in turn, each drawing its part of a fine line
// drawing (like an engineering elevation, on the page's own cream):
// 1 the central plant and its cooling towers, 2 the insulated mains under
// the road with the red drop carrying the water along, 3 a branch and an
// energy transfer station (ETS) at each plot, 4 the buildings rising and
// turning cool while the warmer water runs back to the plant. The step
// being told is set dark in the list beside it.

const INK = '#1a1a17';
const RED = '#dc2626';
const COOL = '#c4dcf0';
const GROUND = 230;
const SUPPLY = 262;
const RETURN = 282;
const START = 100; // where the pipes leave the plant
const END = 620;

const TOWERS = [
  { cx: 232, w: 56, top: 96 },
  { cx: 344, w: 64, top: 54 },
  { cx: 456, w: 52, top: 118 },
  { cx: 568, w: 60, top: 76 },
];

// The four steps' windows on the scroll (of 0 to 1)
const WIN: [number, number][] = [[0.02, 0.2], [0.27, 0.45], [0.52, 0.7], [0.77, 0.95]];

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const local = (p: number, [a, b]: [number, number]) => clamp((p - a) / (b - a));

export default function DistrictStory({ label, title, steps }: { label: string; title: string; steps: Step[] }) {
  const reduce = useReducedMotion();
  const track = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: track, offset: ['start start', 'end end'] });
  // Function pass-through keeps framer-motion computing scroll-linked values itself
  const p = useTransform(scrollYProgress, (v) => (reduce ? 1 : v));
  const [active, setActive] = useState(0);
  useMotionValueEvent(p, 'change', (v) => setActive(Math.min(3, Math.floor(v * 4))));

  if (reduce) {
    return (
      <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
        <div className="lg:col-span-5">
          <Intro label={label} title={title} />
          <StepList steps={steps} active={-1} />
        </div>
        <div className="lg:col-span-7"><Drawing p={p} labels={steps.map((s) => s.title)} /></div>
      </div>
    );
  }

  return (
    <div ref={track} className="relative h-[420svh]">
      <div className="sticky top-0 h-[100svh] flex items-center">
        <div className="w-full grid lg:grid-cols-12 gap-6 lg:gap-14 items-center pt-16 lg:pt-10">
          <div className="lg:col-span-5">
            <Intro label={label} title={title} />
            {/* Wide screens: all four steps, the one being told set dark */}
            <div className="hidden lg:block">
              <StepList steps={steps} active={active} />
            </div>
          </div>
          <div className="lg:col-span-7">
            <Drawing p={p} labels={steps.map((s) => s.title)} />
            {/* Phones: only the step being told, under the drawing */}
            <div className="lg:hidden mt-5 min-h-[7.5rem]">
              {steps.map((s, i) => (
                <motion.div
                  key={s.title}
                  className={i === active ? 'block' : 'hidden'}
                  initial={false}
                  animate={{ opacity: i === active ? 1 : 0, y: i === active ? 0 : 8 }}
                  transition={{ duration: 0.45 }}
                >
                  <span className="font-mono text-[12px] text-accent" dir="ltr">0{i + 1} / 04</span>
                  <p className={`${LIGHT} mt-1 text-[24px] leading-[1.1]`}>{s.title}</p>
                  <p className="mt-2 text-[15px] leading-[1.55] font-medium text-[#1a1a17]/70">{s.text}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Intro({ label, title }: { label: string; title: string }) {
  return (
    <>
      <Label>{label}</Label>
      <h2 className={`${LIGHT} mt-5 text-[34px] sm:text-[44px] lg:text-[clamp(44px,3.8vw,62px)] leading-[1] max-w-[16ch]`}>
        <GrowText text={title} />
      </h2>
    </>
  );
}

function StepList({ steps, active }: { steps: Step[]; active: number }) {
  return (
    <ol className="mt-10 lg:mt-12 border-t border-[#1a1a17]/15">
      {steps.map((s, i) => {
        const on = active < 0 || i === active;
        const done = active >= 0 && i < active;
        return (
          <li key={s.title} className="relative border-b border-[#1a1a17]/15 py-4 lg:py-5 grid grid-cols-[2.75rem_1fr] gap-x-2">
            <span className={`pt-1 font-mono text-[12px] tabular-nums transition-colors duration-500 ${on ? 'text-accent' : 'text-[#1a1a17]/35'}`} dir="ltr">0{i + 1}</span>
            <div>
              <p className={`${LIGHT} text-[22px] lg:text-[24px] leading-[1.1] transition-colors duration-500 ${on ? 'text-[#1a1a17]' : done ? 'text-[#1a1a17]/55' : 'text-[#1a1a17]/30'}`}>{s.title}</p>
              <div className={`grid transition-[grid-template-rows,opacity] duration-500 ease-out ${on ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                <p className="overflow-hidden text-[15px] leading-[1.55] font-medium text-[#1a1a17]/70 max-w-[40ch]">
                  <span className="block pt-2">{s.text}</span>
                </p>
              </div>
            </div>
            {/* A red rule that grows along the step being told */}
            <span className={`absolute -bottom-px start-0 h-px bg-accent origin-left rtl:origin-right transition-transform duration-700 ${active === i ? 'scale-x-100' : 'scale-x-0'} w-full`} aria-hidden="true" />
          </li>
        );
      })}
    </ol>
  );
}

// The line drawing, every part drawn in by the scroll
function Drawing({ p, labels }: { p: MotionValue<number>; labels: string[] }) {
  const seg = (w: [number, number], a = 0, b = 1) => (v: number) => clamp((local(v, w) - a) / (b - a));

  // 1 the plant
  const plantDraw = useTransform(p, seg(WIN[0], 0, 0.75));
  const plantDoor = useTransform(p, (v) => (local(v, WIN[0]) > 0.6 ? 1 : 0));
  // 2 the mains, and the drop running along them
  const supplyDraw = useTransform(p, seg(WIN[1], 0, 0.9));
  // 4 the return
  const returnDraw = useTransform(p, seg(WIN[3], 0.35, 1));
  // The drop: out along the supply in step 2, back along the return in step 4
  const dropX = useTransform(p, (v) => {
    if (v < WIN[2][0]) return START + (END - START) * clamp(local(v, WIN[1]) / 0.9);
    return END - (END - START) * clamp((local(v, WIN[3]) - 0.35) / 0.65);
  });
  const dropY = useTransform(p, (v) => (v < WIN[2][0] ? SUPPLY : RETURN));
  const dropOn = useTransform(p, (v) => {
    const s2 = local(v, WIN[1]);
    const s4 = local(v, WIN[3]);
    if (v >= WIN[1][0] && v < WIN[2][0]) return s2 > 0 && s2 < 0.97 ? 1 : 0;
    if (v >= WIN[3][0]) return s4 > 0.35 && s4 < 0.99 ? 1 : 0;
    return 0;
  });

  const plantLabel = useLabel(p, WIN[0], 0.4);
  const mainsLabel = useLabel(p, WIN[1], 0.5);
  const etsLabel = useLabel(p, WIN[2], 0.5);
  const bldLabel = useLabel(p, WIN[3], 0.4);

  return (
    <svg viewBox="0 0 640 330" className="w-full h-auto" role="img" aria-label={labels.join(', ')} direction="ltr">
      {/* The ground, with a hatch beneath it */}
      <path d={`M0 ${GROUND} H640`} stroke={INK} strokeOpacity={0.45} strokeWidth={1} />
      <path
        d={Array.from({ length: 40 }, (_, i) => `M${i * 16 + 4} ${GROUND + 2} l-6 7`).join(' ')}
        stroke={INK} strokeOpacity={0.14} strokeWidth={1}
      />

      {/* 1 Central plant: the building and its two cooling towers */}
      <motion.path d="M24 230 V150 H128 V230" fill="none" stroke={INK} strokeWidth={1.4} style={{ pathLength: plantDraw }} />
      <motion.path d="M38 150 C44 128 40 112 36 98 H68 C64 112 60 128 66 150 M84 150 C90 128 86 112 82 98 H114 C110 112 106 128 112 150" fill="none" stroke={INK} strokeWidth={1.4} style={{ pathLength: plantDraw }} />
      <motion.path d="M38 170 H114 M38 184 H114" fill="none" stroke={INK} strokeOpacity={0.4} strokeWidth={1} style={{ pathLength: plantDraw }} />
      <motion.rect x={66} y={204} width={20} height={26} fill={RED} style={{ opacity: plantDoor }} />
      <motion.text x={24} y={84} {...TXT} style={plantLabel}>{labels[0].toUpperCase()}</motion.text>

      {/* 2 The mains under the road */}
      <motion.path d={`M${START} 230 V${SUPPLY} H${END}`} fill="none" stroke={INK} strokeWidth={2.4} strokeLinecap="round" style={{ pathLength: supplyDraw }} />
      <motion.text x={150} y={312} {...TXT} style={mainsLabel}>{labels[1].toUpperCase()}</motion.text>

      {/* 3 A branch and an ETS at each plot */}
      {TOWERS.map((t, i) => (
        <Plot key={t.cx} t={t} i={i} p={p} />
      ))}
      <motion.text x={TOWERS[0].cx - 10} y={252} textAnchor="end" {...TXT} fill={RED} fillOpacity={1} style={etsLabel}>{labels[2]}</motion.text>

      {/* 4 The return, back to the plant */}
      <motion.path d={`M${END} ${SUPPLY} V${RETURN} H86 V230`} fill="none" stroke={RED} strokeOpacity={0.85} strokeWidth={1.6} strokeLinecap="round" style={{ pathLength: returnDraw }} />
      <motion.text x={TOWERS[1].cx} y={40} textAnchor="middle" {...TXT} style={bldLabel}>{labels[3].toUpperCase()}</motion.text>

      {/* The drop carrying the water */}
      <motion.circle r={11} fill={RED} fillOpacity={0.16} style={{ cx: dropX, cy: dropY, opacity: dropOn }} />
      <motion.circle r={5} fill={RED} style={{ cx: dropX, cy: dropY, opacity: dropOn }} />
    </svg>
  );
}

// A label fading in part way through its step
function useLabel(p: MotionValue<number>, w: [number, number], at: number) {
  return { opacity: useTransform(p, (v) => clamp((local(v, w) - at) / 0.25)) };
}

const TXT = { fontSize: 11, letterSpacing: '0.08em', fill: INK, fillOpacity: 0.6, className: 'font-mono max-sm:hidden' } as const;

// One plot: its branch and ETS in step 3, then the building rising over it
// in step 4 and turning cool
function Plot({ t, i, p }: { t: (typeof TOWERS)[number]; i: number; p: MotionValue<number> }) {
  const l = t.cx - t.w / 2;
  const r = t.cx + t.w / 2;
  const stagger = i * 0.12;
  const branch = useTransform(p, (v) => clamp((local(v, WIN[2]) - stagger) / 0.4));
  const ets = useTransform(p, (v) => clamp((local(v, WIN[2]) - stagger - 0.3) / 0.2));
  const rise = useTransform(p, (v) => clamp((local(v, WIN[3]) - i * 0.1) / 0.45));
  const floors = useTransform(p, (v) => clamp((local(v, WIN[3]) - i * 0.1 - 0.25) / 0.3));
  const cool = useTransform(p, (v) => clamp((local(v, WIN[3]) - i * 0.1 - 0.45) / 0.3) * 0.55);
  const floorD = Array.from({ length: Math.max(0, Math.floor((200 - t.top) / 14)) }, (_, k) => `M${l + 7} ${t.top + 14 + k * 14} H${r - 7}`).join(' ');
  return (
    <g>
      <motion.rect x={l} y={t.top} width={t.w} height={GROUND - t.top} fill={COOL} style={{ opacity: cool }} />
      <motion.path d={`M${t.cx} ${SUPPLY} V222`} fill="none" stroke={INK} strokeWidth={1.3} style={{ pathLength: branch }} />
      <motion.rect x={t.cx - 6} y={210} width={12} height={12} fill="#f4f3ea" stroke={RED} strokeWidth={1.6} style={{ opacity: ets }} />
      <motion.path d={`M${l} ${GROUND} V${t.top} H${r} V${GROUND}`} fill="none" stroke={INK} strokeWidth={1.4} style={{ pathLength: rise }} />
      <motion.path d={floorD} fill="none" stroke={INK} strokeOpacity={0.3} strokeWidth={1} style={{ opacity: floors }} />
    </g>
  );
}
