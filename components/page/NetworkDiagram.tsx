'use client';

import { useMemo } from 'react';
import { m as motion } from 'framer-motion';
import { useReducedMotion } from '../lx/kit';

type Labels = { plant: string; mains: string; ets: string; buildings: string };

// Seeded random numbers (mulberry32), so the network is the same on every
// visit: generated once from the seed, not redrawn by hand.
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const W = 640;
const H = 380;
const ICE = '#9cc9ee'; // chilled water
const CREAM = '#f4f3ea';
const RED = '#dc2626';
const EASE: [number, number, number, number] = [0.65, 0, 0.35, 1];
const OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

type Win = { x: number; y: number; lit: boolean };
type Branch = {
  fx: number; // where it leaves the main
  up: boolean;
  ets: number; // y of the energy transfer station
  base: number; // y where the building stands on its branch
  bw: number;
  bh: number;
  windows: Win[];
};

// A district cooling network: the central plant on the left, the chilled
// water main running across from it, branches leaving it alternately up
// and down at seeded intervals, an energy transfer station (ETS) on each
// branch, and a tower of seeded size at its end with a grid of windows.
function build(seed: number) {
  const r = rng(seed);
  const plant = { x: 62, y: H / 2 };
  const startX = plant.x + 38;
  const endX = W - 22;
  const count = 7;
  const step = (endX - startX - 56) / count;
  const branches: Branch[] = [];
  for (let k = 0; k < count; k++) {
    const up = k % 2 === 0;
    const fx = startX + 56 + k * step + (r() - 0.5) * step * 0.3;
    const len = 52 + r() * 38;
    const base = up ? plant.y - len : plant.y + len;
    const bw = 24 + Math.round(r() * 12);
    const bh = 30 + Math.round(r() * 48);
    const top = up ? base - bh : base;
    const windows: Win[] = [];
    const cols = Math.max(2, Math.floor((bw - 6) / 7));
    const rows = Math.max(2, Math.floor((bh - 8) / 8));
    const left = fx - bw / 2 + (bw - (cols * 7 - 3)) / 2;
    for (let row = 0; row < rows; row++) {
      for (let c = 0; c < cols; c++) {
        windows.push({ x: left + c * 7, y: top + 5 + row * 8, lit: r() > 0.42 });
      }
    }
    branches.push({ fx, up, ets: up ? plant.y - 18 : plant.y + 18, base, bw, bh, windows });
  }
  return { plant, startX, endX, branches };
}

// The district cooling network on a dark card: the main draws in from the
// plant, the branches follow, then chilled water keeps flowing along them
// as moving pulses and each tower's windows light up as it is reached.
// The names sit in a legend beneath, clear of every line.
export default function NetworkDiagram({ labels, seed = 2003 }: { labels: Labels; seed?: number }) {
  const reduce = useReducedMotion();
  const { plant, startX, endX, branches } = useMemo(() => build(seed), [seed]);
  const view = { once: true, margin: '-15% 0px' } as const;

  const draw = (delay: number, dur = 1.2) =>
    reduce
      ? {}
      : { initial: { pathLength: 0 }, whileInView: { pathLength: 1 }, viewport: view, transition: { duration: dur, delay, ease: EASE } };
  const pop = (delay: number) =>
    reduce
      ? {}
      : { initial: { opacity: 0, scale: 0.6 }, whileInView: { opacity: 1, scale: 1 }, viewport: view, transition: { duration: 0.55, delay, ease: OUT } };
  const fade = (delay: number, to = 1) =>
    reduce
      ? { opacity: to }
      : { initial: { opacity: 0 }, whileInView: { opacity: to }, viewport: view, transition: { duration: 0.6, delay, ease: OUT } };
  // Pulses of water running along a path, started once it has drawn in
  const flow = (delay: number, dur: number) =>
    reduce
      ? { style: { opacity: 0 } }
      : {
          initial: { opacity: 0, strokeDashoffset: 0 },
          whileInView: { opacity: 1, strokeDashoffset: -40 },
          viewport: view,
          transition: {
            opacity: { duration: 0.4, delay },
            strokeDashoffset: { duration: dur, delay, ease: 'linear' as const, repeat: Infinity },
          },
        };

  const mainD = `M${startX},${plant.y} L${endX},${plant.y}`;
  const reach = (b: Branch) => 0.25 + ((b.fx - startX) / (endX - startX)) * 1.3; // when the main reaches a branch

  return (
    <div className="relative overflow-hidden rounded-[18px] md:rounded-[22px] bg-foreground text-card p-4 sm:p-6 md:p-8">
      {/* A soft red glow behind the plant and a cool one across the network */}
      <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(40% 55% at 10% 50%, rgba(220,38,38,0.16), transparent 70%), radial-gradient(60% 70% at 70% 50%, rgba(156,201,238,0.07), transparent 70%)' }} aria-hidden="true" />

      <svg viewBox={`0 0 ${W} ${H}`} className="relative w-full h-auto" role="img" aria-label={`${labels.plant}, ${labels.mains}, ${labels.ets}, ${labels.buildings}`} direction="ltr">
        {/* Faint ground grid */}
        <g stroke={CREAM} strokeOpacity={0.05} strokeWidth={1}>
          {Array.from({ length: 11 }, (_, i) => <line key={`v${i}`} x1={i * 64} y1={0} x2={i * 64} y2={H} />)}
          {Array.from({ length: 7 }, (_, i) => <line key={`h${i}`} x1={0} y1={i * 64} x2={W} y2={i * 64} />)}
        </g>

        {/* Branches, then the water running up them */}
        {branches.map((b, i) => {
          const d = `M${b.fx},${plant.y} L${b.fx},${b.base}`;
          return (
            <g key={`b${i}`}>
              <motion.path d={d} fill="none" stroke={ICE} strokeOpacity={0.35} strokeWidth={1.6} {...draw(reach(b), 0.5)} />
              <motion.path d={d} fill="none" stroke={ICE} strokeWidth={1.8} strokeLinecap="round" strokeDasharray="3 17" {...flow(reach(b) + 0.5, 1.4)} />
            </g>
          );
        })}

        {/* The main: a soft halo, the pipe, and the water running along it */}
        <motion.path d={mainD} fill="none" stroke={ICE} strokeOpacity={0.18} strokeWidth={10} strokeLinecap="round" {...draw(0.25, 1.3)} />
        <motion.path d={mainD} fill="none" stroke={ICE} strokeWidth={3} strokeLinecap="round" {...draw(0.25, 1.3)} />
        <motion.path d={mainD} fill="none" stroke="#ffffff" strokeWidth={2.4} strokeLinecap="round" strokeDasharray="4 16" {...flow(1.5, 1.1)} />

        {/* ETS on each branch, a tower at each end */}
        {branches.map((b, i) => {
          const t = reach(b);
          const top = b.up ? b.base - b.bh : b.base;
          return (
            <g key={`n${i}`}>
              <motion.g style={{ transformOrigin: `${b.fx}px ${b.ets}px` }} {...pop(t + 0.35)}>
                <circle cx={b.fx} cy={b.ets} r={7.5} fill={RED} fillOpacity={0.18} />
                <circle cx={b.fx} cy={b.ets} r={4.2} fill="#1a1a17" stroke={RED} strokeWidth={2} />
              </motion.g>
              <motion.g style={{ transformOrigin: `${b.fx}px ${b.base}px` }} {...pop(t + 0.45)}>
                <rect x={b.fx - b.bw / 2} y={top} width={b.bw} height={b.bh} rx={2.5} fill="#24241f" stroke={CREAM} strokeOpacity={0.4} strokeWidth={1.1} />
                {b.windows.map((w, k) => (
                  <rect key={k} x={w.x} y={w.y} width={3.2} height={4} rx={0.6} fill={CREAM} fillOpacity={0.1} />
                ))}
              </motion.g>
              {/* Windows lighting up once the chilled water arrives */}
              <g>
                {b.windows.filter((w) => w.lit).map((w, k) => (
                  <motion.rect key={k} x={w.x} y={w.y} width={3.2} height={4} rx={0.6} fill={ICE} {...fade(t + 0.9 + (k % 5) * 0.08, 0.85)} />
                ))}
              </g>
            </g>
          );
        })}

        {/* The plant, breathing a little */}
        <motion.g style={{ transformOrigin: `${plant.x}px ${plant.y}px` }} {...pop(0)}>
          {!reduce && (
            <motion.rect
              x={plant.x - 46} y={plant.y - 42} width={92} height={84} rx={14} fill={RED}
              animate={{ opacity: [0.1, 0.28, 0.1] }}
              transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
            />
          )}
          <rect x={plant.x - 36} y={plant.y - 32} width={72} height={64} rx={9} fill={RED} />
          <path d={`M${plant.x - 15},${plant.y + 8} q7.5,-14 15,0 t15,0 M${plant.x - 15},${plant.y - 7} q7.5,-14 15,0 t15,0`} fill="none" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" />
        </motion.g>
      </svg>

      {/* What is what, clear of the lines */}
      <ul className="relative mt-4 md:mt-6 pt-4 md:pt-5 border-t border-card/[0.12] grid grid-cols-2 sm:flex sm:flex-wrap gap-x-7 gap-y-3 text-[10.5px] md:text-[11px] font-medium tracking-[0.1em] uppercase text-card/75">
        <li className="flex items-center gap-2.5"><span className="w-3 h-3 rounded-[3px] bg-accent" aria-hidden="true" />{labels.plant}</li>
        <li className="flex items-center gap-2.5"><span className="w-5 h-[3px] rounded-full" style={{ background: ICE, boxShadow: `0 0 8px ${ICE}` }} aria-hidden="true" />{labels.mains}</li>
        <li className="flex items-center gap-2.5"><span className="w-3 h-3 rounded-full border-2 border-accent" aria-hidden="true" />{labels.ets}</li>
        <li className="flex items-center gap-2.5"><span className="w-2.5 h-3.5 rounded-[2px] border border-card/50 bg-foreground" aria-hidden="true" />{labels.buildings}</li>
      </ul>
    </div>
  );
}
