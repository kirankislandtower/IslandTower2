'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { m as motion, useMotionValueEvent, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { useReducedMotion } from '../lx/kit';
import { Label } from '@/components/home/ui';
import GrowText, { LIGHT } from '@/components/page/GrowText';

// The 3D scene loads on its own, after the page, and only where WebGL works
const DistrictScene3D = dynamic(() => import('@/components/page/DistrictScene3D'), { ssr: false });

function webglAvailable() {
  // Keep the animated drawing on constrained phones. It tells the same
  // four steps without allocating the city meshes and shadow maps.
  const memory = (navigator as Navigator & {deviceMemory?: number}).deviceMemory;
  if (matchMedia('(pointer: coarse), (max-width: 767px)').matches &&
      ((memory ?? 8) <= 4 || (navigator.hardwareConcurrency || 8) <= 4)) return false;
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch {
    return false;
  }
}

type Step = { title: string; text: string };
type Legend = { out: string; back: string; scope: string };

// How district cooling works, told with the scroll. The section holds still
// while four steps play in turn, each drawing its part of a fine line
// drawing (an engineering elevation in a rounded panel: sky, road, ground):
// 1 the central plant and its cooling towers, 2 the insulated mains under
// the road with the red drop carrying the water along, 3 a branch and an
// energy transfer station (ETS) at each plot, 4 the buildings rising and
// turning cool while the warmer water runs back to the plant. The step
// being told is set dark in the list beside it.

const INK = '#1a1a17';
const RED = '#dc2626';
const BLUE = '#2f7fc1';
const COOL = '#cfe3f3';
const GROUND = 232; // road surface
const SUPPLY = 276; // chilled supply, under the road
const RETURN = 300; // warm return
const START = 104; // where the pipes leave the plant
const END = 616;

// The buildings each main serves: where they stand, their width and height,
// and whether it is the slender tower with the stepped crown
const TOWERS = [
  { cx: 238, w: 60, top: 112, slim: false },
  { cx: 340, w: 46, top: 30, slim: true },
  { cx: 446, w: 70, top: 92, slim: false },
  { cx: 556, w: 58, top: 66, slim: false },
];

// The four steps' windows on the scroll (of 0 to 1)
const WIN: [number, number][] = [[0.02, 0.2], [0.27, 0.45], [0.52, 0.7], [0.77, 0.95]];

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const local = (p: number, [a, b]: [number, number]) => clamp((p - a) / (b - a));

export default function DistrictStory({ label, title, steps, legend }: { label: string; title: string; steps: Step[]; legend: Legend }) {
  const reduce = useReducedMotion();
  const track = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: track, offset: ['start start', 'end end'] });
  // Function pass-through keeps framer-motion computing scroll-linked values itself
  const p = useTransform(scrollYProgress, (v) => (reduce ? 1 : v));
  const [active, setActive] = useState(0);
  // 3D where the browser can draw it; the flat drawing otherwise
  const [use3d, setUse3d] = useState(false);
  useEffect(() => {
    const section = track.current;
    if (!section || reduce || use3d) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      setUse3d(webglAvailable());
    }, { rootMargin: '280px 0px' });
    observer.observe(section);
    return () => observer.disconnect();
  }, [reduce, use3d]);
  useMotionValueEvent(p, 'change', (v) => setActive(Math.min(3, Math.floor(v * 4))));

  if (reduce) {
    return (
      <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
        <div className="lg:col-span-5">
          <Intro label={label} title={title} />
          <StepList steps={steps} active={-1} />
        </div>
        <div className="lg:col-span-7"><Drawing p={p} labels={steps.map((s) => s.title)} legend={legend} /></div>
      </div>
    );
  }

  return (
    <div ref={track} className="relative h-[420svh]">
      <div className="sticky top-0 h-[100svh] flex items-start">
        <div className="w-full grid lg:grid-cols-12 gap-6 lg:gap-10 items-center pt-24 lg:pt-28">
          <div className="lg:col-span-4">
            <Intro label={label} title={title} />
            {/* Wide screens: all four steps, the one being told set dark */}
            <div className="hidden lg:block">
              <StepList steps={steps} active={active} />
            </div>
          </div>
          <div className="lg:col-span-8">
            {use3d ? (
              <DistrictScene3D p={p} labels={steps.map((s) => s.title)} legend={legend} />
            ) : (
              <Drawing p={p} labels={steps.map((s) => s.title)} legend={legend} />
            )}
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
                  <span className="font-mono text-[12px] text-[#c81620]" dir="ltr">0{i + 1} / 04</span>
                  <p className={`${LIGHT} mt-1 text-[24px] leading-[1.1]`}>{s.title}</p>
                  <p className="mt-2 text-[15px] leading-[1.55] font-medium text-foreground/70">{s.text}</p>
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
    <ol className="mt-10 lg:mt-12 border-t border-foreground/15">
      {steps.map((s, i) => {
        const on = active < 0 || i === active;
        const done = active >= 0 && i < active;
        return (
          <li key={s.title} className="relative border-b border-foreground/15 py-4 lg:py-5 grid grid-cols-[2.75rem_1fr] gap-x-2">
            <span className={`pt-1 font-mono text-[12px] tabular-nums transition-colors duration-500 ${on ? 'text-[#c81620]' : 'text-foreground/65'}`} dir="ltr">0{i + 1}</span>
            <div>
              <p className={`${LIGHT} text-[22px] lg:text-[24px] leading-[1.1] transition-colors duration-500 ${on ? 'text-foreground' : done ? 'text-foreground/55' : 'text-foreground/30'}`}>{s.title}</p>
              <div className={`grid transition-[grid-template-rows,opacity] duration-500 ease-out ${on ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                <p className="overflow-hidden text-[15px] leading-[1.55] font-medium text-foreground/70 max-w-[40ch]">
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

// The drawing, every part drawn in by the scroll, in a rounded panel: sky
// above, the road, and the ground cut away beneath it to show the mains
function Drawing({ p, labels, legend }: { p: MotionValue<number>; labels: string[]; legend: Legend }) {
  const seg = (w: [number, number], a = 0, b = 1) => (v: number) => clamp((local(v, w) - a) / (b - a));

  // 1 the plant
  const plantDraw = useTransform(p, seg(WIN[0], 0, 0.75));
  const plantFill = useTransform(p, seg(WIN[0], 0.5, 1));
  // 2 the supply main, then water flowing along it
  const supplyDraw = useTransform(p, seg(WIN[1], 0, 0.9));
  const supplyFlow = useTransform(p, (v) => (v >= WIN[1][0] + (WIN[1][1] - WIN[1][0]) * 0.9 ? 1 : 0));
  // 4 the return
  const returnDraw = useTransform(p, seg(WIN[3], 0.35, 1));
  const returnFlow = useTransform(p, (v) => (local(v, WIN[3]) >= 0.99 ? 1 : 0));
  // The drop: out along the supply in step 2, back along the return in step 4
  const dropX = useTransform(p, (v) => {
    if (v < WIN[2][0]) return START + (END - START) * clamp(local(v, WIN[1]) / 0.9);
    return END - (END - START) * clamp((local(v, WIN[3]) - 0.35) / 0.65);
  });
  const dropY = useTransform(p, (v) => (v < WIN[2][0] ? SUPPLY : RETURN));
  const dropFill = useTransform(p, (v) => (v < WIN[2][0] ? BLUE : RED));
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
  const backLabel = useLabel(p, WIN[3], 0.7);
  const scopeOn = useLabel(p, WIN[3], 0.85);
  const trench = useTransform(p, seg(WIN[1], 0, 0.3));

  const supplyD = `M${START} ${GROUND} V${SUPPLY} H${END}`;
  const returnD = `M${END} ${SUPPLY} V${RETURN} H${START - 22} V${GROUND}`;

  return (
    <div className="relative">
      <svg viewBox="0 0 640 360" className="block w-full h-auto" role="img" aria-label={labels.join(', ')} direction="ltr">
        <defs>
          <linearGradient id="dc-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#e4eef6" />
            <stop offset="1" stopColor="#f6f4ec" />
          </linearGradient>
          <linearGradient id="dc-soil" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#e9dcc4" />
            <stop offset="1" stopColor="#dccbab" />
          </linearGradient>
          <pattern id="dc-grain" width="10" height="10" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="3" r="0.7" fill="#a88f66" fillOpacity="0.35" />
            <circle cx="7" cy="8" r="0.6" fill="#a88f66" fillOpacity="0.3" />
          </pattern>
        </defs>

        {/* Sky, road and the ground cut away beneath it */}
        
        <rect x="0" y={GROUND + 8} width="640" height={360 - GROUND - 8} fill="url(#dc-soil)" />
        <rect x="0" y={GROUND + 8} width="640" height={360 - GROUND - 8} fill="url(#dc-grain)" />
        <rect x="0" y={GROUND} width="640" height="8" fill="#3b3b36" />
        <path d={Array.from({ length: 16 }, (_, i) => `M${i * 42 + 8} ${GROUND + 4} h20`).join(' ')} stroke="#f4f3ea" strokeWidth="1.2" strokeOpacity="0.8" />

        {/* 1 Central plant: the building, its cooling towers with fans, and the pipes out */}
        <motion.rect x="20" y="146" width="112" height={GROUND - 146} rx="3" fill="#ffffff" style={{ opacity: plantFill }} />
        <motion.path d={`M20 ${GROUND} V146 H132 V${GROUND}`} fill="none" stroke={INK} strokeWidth={1.4} style={{ pathLength: plantDraw }} />
        <motion.path d="M30 146 V112 H72 V146 M80 146 V112 H122 V146" fill="none" stroke={INK} strokeWidth={1.4} style={{ pathLength: plantDraw }} />
        <motion.g style={{ opacity: plantFill }}>
          <ellipse cx="51" cy="112" rx="14" ry="4" fill="none" stroke={INK} strokeWidth="1.2" />
          <ellipse cx="101" cy="112" rx="14" ry="4" fill="none" stroke={INK} strokeWidth="1.2" />
          <path d="M36 124 H66 M36 132 H66 M86 124 H116 M86 132 H116" stroke={INK} strokeOpacity="0.3" />
          {/* Cut-away: two chillers and a pump inside the plant */}
          <rect x="30" y="160" width="40" height="22" rx="11" fill={COOL} stroke={INK} strokeWidth="1.1" />
          <rect x="30" y="190" width="40" height="22" rx="11" fill={COOL} stroke={INK} strokeWidth="1.1" />
          <path d="M38 171 h24 M38 201 h24" stroke={INK} strokeOpacity="0.35" />
          <circle cx="104" cy="214" r="9" fill="#ffffff" stroke={INK} strokeWidth="1.1" />
          <path d="M70 171 H90 V214 H95 M70 201 H90" fill="none" stroke={BLUE} strokeWidth="1.6" />
          <path d="M113 214 H118 V232" fill="none" stroke={BLUE} strokeWidth="1.6" />
        </motion.g>
        <Chip x={20} y={82} text={labels[0]} style={plantLabel} />

        {/* The trench the mains are laid in, bedded in sand */}
        <motion.rect x={START - 34} y={GROUND + 30} width={END - START + 54} height={RETURN - GROUND - 12} rx={4} fill="#f5ecda" stroke={INK} strokeOpacity={0.25} strokeDasharray="3 4" style={{ opacity: trench }} />

        {/* 2 The supply main under the road, chilled water flowing along it */}
        <motion.path d={supplyD} fill="none" stroke={BLUE} strokeOpacity={0.25} strokeWidth={9} strokeLinecap="butt" style={{ pathLength: supplyDraw }} />
        <motion.path d={supplyD} fill="none" stroke={BLUE} strokeWidth={4} strokeLinecap="butt" style={{ pathLength: supplyDraw }} />
        <motion.path d={supplyD} fill="none" stroke="#ffffff" strokeWidth={1.6} strokeDasharray="4 8" className="dc-flow" style={{ opacity: supplyFlow }} />
        <Chip x={START - 34} y={330} text={legend.out} dot={BLUE} style={mainsLabel} />

        {/* 3 A branch and an ETS at each plot */}
        {TOWERS.map((t, i) => (
          <Plot key={t.cx} t={t} i={i} p={p} />
        ))}
        <Chip x={TOWERS[0].cx - 92} y={GROUND - 28} text={labels[2]} dot={RED} style={etsLabel} />

        {/* 4 The warm return, back to the plant */}
        <motion.path d={returnD} fill="none" stroke={RED} strokeOpacity={0.2} strokeWidth={8} strokeLinecap="butt" style={{ pathLength: returnDraw }} />
        <motion.path d={returnD} fill="none" stroke={RED} strokeWidth={3.4} strokeLinecap="butt" style={{ pathLength: returnDraw }} />
        <motion.path d={returnD} fill="none" stroke="#ffffff" strokeWidth={1.4} strokeDasharray="4 8" className="dc-flow" style={{ opacity: returnFlow }} />
        <Chip x={TOWERS[2].cx - 40} y={22} text={labels[3]} style={bldLabel} />
        <Chip x={START + 150} y={330} text={legend.back} dot={RED} style={backLabel} />

        {/* Our part of it, plant to building */}
        <Chip x={20} y={22} text={legend.scope} dot={RED} style={scopeOn} strong />

        {/* The drop carrying the water */}
        <motion.circle r={12} style={{ cx: dropX, cy: dropY, opacity: dropOn, fill: dropFill, fillOpacity: 0.18 }} />
        <motion.circle r={5.5} style={{ cx: dropX, cy: dropY, opacity: dropOn, fill: dropFill }} />
      </svg>
    </div>
  );
}

// A label fading in part way through its step
function useLabel(p: MotionValue<number>, w: [number, number], at: number) {
  return { opacity: useTransform(p, (v) => clamp((local(v, w) - at) / 0.25)) };
}

// A small tag for each part of the drawing (hidden on the narrowest screens,
// where the step text sits under the drawing instead)
function Chip({ x, y, text, dot = INK, style, strong = false }: { x: number; y: number; text: string; dot?: string; style: { opacity: MotionValue<number> }; strong?: boolean }) {
  const w = text.length * 6.6 + 30;
  return (
    <motion.g style={style} className="max-sm:hidden">
      <rect x={x} y={y} width={w} height={20} rx={10} fill={strong ? RED : '#ffffff'} stroke={strong ? RED : INK} strokeOpacity={strong ? 1 : 0.12} />
      <circle cx={x + 11} cy={y + 10} r={3} fill={strong ? '#ffffff' : dot} />
      <text x={x + 19} y={y + 13.5} fontSize={10.5} letterSpacing="0.06em" fill={strong ? '#ffffff' : INK} className="font-mono">{text.toUpperCase()}</text>
    </motion.g>
  );
}

// One plot: its branch and ETS in step 3, then the building rising over it
// in step 4 and turning cool
function Plot({ t, i, p }: { t: (typeof TOWERS)[number]; i: number; p: MotionValue<number> }) {
  const l = t.cx - t.w / 2;
  const r = t.cx + t.w / 2;
  const stagger = i * 0.12;
  const branch = useTransform(p, (v) => clamp((local(v, WIN[2]) - stagger) / 0.4));
  const ets = useTransform(p, (v) => clamp((local(v, WIN[2]) - stagger - 0.3) / 0.2));
  const rise = useTransform(p, (v) => clamp((local(v, WIN[3]) - i * 0.1) / 0.45));
  const windows = useTransform(p, (v) => clamp((local(v, WIN[3]) - i * 0.1 - 0.25) / 0.3));
  const cool = useTransform(p, (v) => clamp((local(v, WIN[3]) - i * 0.1 - 0.45) / 0.3));

  // The outline: a plain block, or the slender tower stepping in to a spire
  const outline = t.slim
    ? `M${l} ${GROUND} V${t.top + 120} H${l + 6} V${t.top + 60} H${l + 12} V${t.top + 18} L${t.cx} ${t.top - 22} L${r - 12} ${t.top + 18} V${t.top + 60} H${r - 6} V${t.top + 120} H${r} V${GROUND}`
    : `M${l} ${GROUND} V${t.top} H${r} V${GROUND}`;
  // A grid of windows
  const cols = t.slim ? 2 : 3;
  const startY = t.slim ? t.top + 70 : t.top + 12;
  const cellW = (t.w - 16) / cols;
  const rows = Math.max(0, Math.floor((GROUND - 14 - startY) / 13));
  const win: string[] = [];
  for (let k = 0; k < rows; k++) for (let c = 0; c < cols; c++) win.push(`M${l + 8 + c * cellW + 2} ${startY + k * 13} h${cellW - 6} v6 h-${cellW - 6} Z`);

  return (
    <g>
      <motion.path d={outline} fill={COOL} stroke="none" style={{ opacity: cool }} />
      <motion.path d={outline} fill="#ffffff" fillOpacity={0.6} stroke="none" style={{ opacity: rise }} />
      {/* Branch up from the supply, and back down to the return */}
      <motion.path d={`M${t.cx - 5} ${SUPPLY} V${GROUND + 22}`} fill="none" stroke={BLUE} strokeWidth={2} style={{ pathLength: branch }} />
      <motion.path d={`M${t.cx + 5} ${GROUND + 22} V${RETURN}`} fill="none" stroke={RED} strokeWidth={1.8} style={{ pathLength: branch }} />
      <motion.g style={{ opacity: ets }}>
        <rect x={t.cx - 12} y={GROUND + 10} width={24} height={14} rx={3} fill="#ffffff" stroke={RED} strokeWidth={1.5} />
        <path d={`M${t.cx - 8} ${GROUND + 17} l3 -4 l3 8 l3 -8 l3 8 l3 -4`} fill="none" stroke={RED} strokeWidth={1.1} strokeLinejoin="round" />
      </motion.g>
      <motion.path d={outline} fill="none" stroke={INK} strokeWidth={1.4} strokeLinejoin="round" style={{ pathLength: rise }} />
      <motion.path d={win.join(' ')} fill={INK} fillOpacity={0.14} stroke="none" style={{ opacity: windows }} />
    </g>
  );
}
