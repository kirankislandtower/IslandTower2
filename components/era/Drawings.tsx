'use client';

import { useEffect, useRef, useState } from 'react';
import { useInView } from 'framer-motion';

// Line drawings of the work, in the manner of the logo: thin strokes, no
// fill. Each one draws itself in once when it scrolls into view, and white
// dashes of chilled water then keep running through its pipes. Before the
// script runs they show complete, so nothing depends on the animation.

export type DrawingKey = 'trench' | 'chamber' | 'flushing' | 'ets' | 'plant' | 'network' | 'airport' | 'beach' | 'ahu';

type Art = { m: string[]; s: string[]; f: string[]; label?: { x: number; y: number; text: string }[] };

// ---- shape helpers, all as path data in a 400 x 500 box -----------------
const circle = (cx: number, cy: number, r: number) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
const ellipse = (cx: number, cy: number, rx: number, ry: number) => `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0`;
const rect = (x: number, y: number, w: number, h: number) => `M${x} ${y}h${w}v${h}h${-w}Z`;
const hpipe = (x1: number, x2: number, y: number, r: number) => `M${x1} ${y - r}H${x2}M${x1} ${y + r}H${x2}`;
const vpipe = (x: number, y1: number, y2: number, r: number) => `M${x - r} ${y1}V${y2}M${x + r} ${y1}V${y2}`;
const hflange = (x: number, y: number, r: number) => rect(x - 3, y - r - 6, 6, 2 * r + 12);
const vflange = (x: number, y: number, r: number) => rect(x - r - 6, y - 3, 2 * r + 12, 6);
// a valve on a level pipe: the bow-tie body, its stem and handwheel
const valve = (x: number, y: number, r: number, stem = 26) =>
  `M${x - r} ${y - r}L${x + r} ${y + r}V${y - r}L${x - r} ${y + r}Z M${x} ${y - r}V${y - r - stem}` + ellipse(x, y - r - stem - 3, r + 8, 4);
const range = (a: number, b: number, step: number) => { const o: number[] = []; for (let v = a; v <= b + 1e-6; v += step) o.push(v); return o; };

// the terminal roof of the airport, and the mullions under it
const roofPt = (t: number) => {
  const [x0, y0, x1, y1, x2, y2] = [20, 320, 150, 206, 290, 320];
  const u = 1 - t;
  return [u * u * x0 + 2 * u * t * x1 + t * t * x2, u * u * y0 + 2 * u * t * y1 + t * t * y2];
};

const ART: Record<DrawingKey, Art> = {
  // a cut through the road: the trench, and the two large mains in it
  trench: {
    m: [
      'M0 150H90L122 400H308L340 150H400',
      circle(172, 330, 44), circle(258, 330, 44),
      'M300 150V64H318V44H342V64H360V150', 'M30 150V96H72V150',
    ],
    s: [
      'M0 140H400', circle(172, 330, 36), circle(258, 330, 36), 'M122 380H308', 'M106 262H324', rect(150, 236, 130, 8),
      ...range(184, 372, 28).map((y) => { const x = 90 + ((y - 150) * 32) / 250; return `M${x - 10} ${y}l-16 16`; }),
      ...range(184, 372, 28).map((y) => { const x = 340 - ((y - 150) * 32) / 250; return `M${x + 10} ${y}l16 16`; }),
      ...range(70, 140, 14).map((y) => `M306 ${y}H354`),
      'M122 440H308M122 432V448M308 432V448',
    ],
    f: [circle(172, 330, 16), circle(258, 330, 16)],
    label: [{ x: 215, y: 474, text: '1,200 mm' }],
  },

  // a valve chamber under the road, a main running through it
  chamber: {
    m: [
      'M0 110H160M240 110H400', 'M70 110V440H330V110', 'M86 126V424H314V126H240M160 126H86', 'M160 110V126M240 110V126', 'M150 103H250',
      hpipe(0, 400, 360, 22), hflange(230, 360, 22), hflange(280, 360, 22), valve(255, 360, 22, 68),
    ],
    s: ['M176 126V330M196 126V330', ...range(150, 318, 24).map((y) => `M176 ${y}H196`), 'M110 382H200V424M110 382V424', 'M248 290L262 290', ...range(20, 60, 20).map((x) => `M${x} 96l12 -12`)],
    f: ['M0 360H400'],
  },

  // a flushing pump: motor, coupling, the pump and its discharge
  flushing: {
    m: [
      'M40 420H360M40 432H360M40 420V432M360 420V432',
      'M60 285Q60 270 75 270H200V400H75Q60 400 60 385Z', 'M80 400V420M180 400V420', rect(200, 318, 25, 34),
      circle(285, 335, 58), 'M250 385L240 420M320 385L330 420',
      hpipe(343, 400, 335, 18), hflange(354, 335, 18),
      'M284 290V150Q284 118 316 118H400', 'M316 290V160Q316 150 326 150H400', vflange(300, 230, 16),
      'M300 118V100', circle(300, 84, 16), 'M344 118L376 150V118L344 150Z', 'M360 118V100', ellipse(360, 96, 20, 5),
    ],
    s: [...range(80, 190, 12).map((x) => `M${x} 282V388`), circle(285, 335, 22), 'M300 84L310 76'],
    f: ['M300 285V134H400', 'M400 335H343'],
  },

  // the energy transfer station: a plate heat exchanger between the
  // district network and the building
  ets: {
    m: [
      rect(120, 120, 20, 310), rect(260, 120, 16, 310), 'M112 112H330M112 438H330', 'M322 104V446',
      hpipe(0, 120, 170, 16), hpipe(0, 120, 380, 16), hflange(100, 170, 16), hflange(100, 380, 16),
      valve(50, 170, 16), valve(50, 380, 16),
      hpipe(276, 400, 230, 14), hpipe(276, 400, 320, 14), hflange(360, 230, 14), hflange(360, 320, 14),
    ],
    s: range(146, 254, 6).map((x) => `M${x} 130V420`),
    f: ['M0 170H120', 'M120 380H0', 'M276 230H400', 'M400 320H276'],
    label: [{ x: 60, y: 470, text: 'NETWORK' }, { x: 340, y: 470, text: 'BUILDING' }],
  },

  // a plant room: two chillers under the supply and return headers
  plant: {
    m: [
      'M20 60H380', 'M20 440H380', rect(30, 330, 160, 100), rect(210, 330, 160, 100),
      hpipe(20, 380, 150, 12), hpipe(20, 380, 200, 12),
      vpipe(80, 162, 330, 8), vpipe(150, 212, 330, 8), vpipe(260, 162, 330, 8), vpipe(330, 212, 330, 8),
      valve(80, 270, 8, 14), valve(150, 280, 8, 14), valve(260, 270, 8, 14), valve(330, 280, 8, 14),
    ],
    s: [
      'M60 60V138M200 60V138M340 60V138',
      circle(70, 390, 18), circle(112, 390, 18), rect(140, 350, 36, 64),
      circle(250, 390, 18), circle(292, 390, 18), rect(320, 350, 36, 64),
      'M30 440V430M190 440V430M210 440V430M370 440V430',
    ],
    f: ['M20 150H380', 'M380 200H20', 'M80 162V330', 'M150 330V212', 'M260 162V330', 'M330 330V212'],
  },

  // a district cooling network in plan: one plant, the mains, the buildings
  network: {
    m: [
      rect(40, 200, 80, 100),
      'M120 250H220', 'M220 250V120H340', 'M220 250H290', 'M220 250V400H330', 'M220 330H150V380', 'M220 160H160V110',
      rect(340, 90, 50, 60), rect(290, 220, 60, 60), rect(330, 370, 60, 60), rect(120, 380, 60, 60), rect(130, 60, 60, 50),
      circle(220, 250, 5), circle(220, 330, 4), circle(220, 160, 4),
    ],
    s: [
      circle(62, 228, 12), circle(98, 228, 12), 'M50 262H110M50 280H110',
      rect(348, 98, 34, 44), rect(300, 230, 40, 40), rect(340, 380, 40, 40), rect(130, 390, 40, 40), rect(140, 68, 40, 34),
      rect(214, 196, 12, 12), rect(256, 394, 12, 12), 'M370 476L380 446L390 476L380 468Z',
    ],
    f: ['M120 250H220', 'M220 250V120H340', 'M220 250H290', 'M220 250V400H330', 'M220 330H150V380', 'M220 160H160V110'],
  },

  // an airport: the terminal roof, the tower, the mains beneath
  airport: {
    m: [
      'M0 320H400', 'M20 320Q150 206 290 320',
      'M330 320V170M350 320V170', 'M316 170L322 140H358L364 170Z', 'M340 140V112',
      'M60 120H200Q215 120 215 128Q215 136 200 136H70L60 128Z', 'M130 136L108 170H122L160 136', 'M70 128L60 104H72L92 128',
      hpipe(0, 400, 390, 14), hpipe(0, 400, 432, 14), vpipe(150, 320, 376, 8),
    ],
    s: [
      'M40 320Q150 226 270 320', 'M322 152H358',
      ...range(0.1, 0.9, 0.1).map((t) => { const [x, y] = roofPt(t); return `M${x.toFixed(1)} ${(y + 4).toFixed(1)}V320`; }),
      ...range(334, 346, 6).map((x) => `M${x} 180V310`), ...range(12, 388, 32).map((x) => `M${x} 340l10 10`),
    ],
    f: ['M0 390H400', 'M400 432H0', 'M150 376V320'],
  },

  // the beachfront: the logo's own waves, towers on the shore, a main
  // under the promenade
  beach: {
    m: [
      ...[420, 444, 468].map((y) => `M0 ${y}Q50 ${y - 14} 100 ${y}T200 ${y}T300 ${y}T400 ${y}`),
      'M0 330H400', 'M60 330V160H80V130H100V160H120V330', 'M170 330Q198 250 204 120H236Q242 250 270 330', 'M300 330V200H326V176H350V200H364V330',
      hpipe(0, 400, 368, 10), circle(330, 90, 15),
    ],
    s: [
      ...range(180, 310, 20).map((y) => `M64 ${y}H116`),
      ...range(140, 300, 22).map((y) => { const w = 16 + (y - 120) * 0.21; return `M${220 - w} ${y + 10}L220 ${y}L${220 + w} ${y + 10}`; }), 'M220 120V330',
      ...range(214, 314, 20).map((y) => `M304 ${y}H360`),
      ...[0, 45, 90, 135, 180, 225, 270, 315].map((a) => { const r = (a * Math.PI) / 180; return `M${(330 + 21 * Math.cos(r)).toFixed(1)} ${(90 + 21 * Math.sin(r)).toFixed(1)}L${(330 + 30 * Math.cos(r)).toFixed(1)} ${(90 + 30 * Math.sin(r)).toFixed(1)}`; }),
    ],
    f: ['M0 368H400'],
  },

  // a fresh air plant: an air handling unit, its coil fed with chilled water
  ahu: {
    m: [
      'M20 380H380', rect(30, 200, 340, 160), 'M60 360V380M340 360V380', 'M60 200V120H130V200', rect(370, 222, 30, 76),
      circle(250, 280, 48), vpipe(130, 360, 450, 6), vpipe(160, 360, 450, 6),
    ],
    s: [
      'M110 200V360M180 200V360M310 200V360',
      'M40 214L56 232L40 250L56 268L40 286L56 304L40 322L56 340',
      ...range(118, 172, 8).map((x) => `M${x} 210V350`),
      circle(250, 280, 14), ...[0, 90, 180, 270].map((a) => { const r = (a * Math.PI) / 180; return `M${(250 + 14 * Math.cos(r)).toFixed(1)} ${(280 + 14 * Math.sin(r)).toFixed(1)}Q${(250 + 40 * Math.cos(r + 0.9)).toFixed(1)} ${(280 + 40 * Math.sin(r + 0.9)).toFixed(1)} ${(250 + 46 * Math.cos(r + 0.2)).toFixed(1)} ${(280 + 46 * Math.sin(r + 0.2)).toFixed(1)}`; }),
      ...range(134, 186, 13).map((y) => `M66 ${y}H124`),
    ],
    f: ['M130 450V360', 'M160 360V450', 'M95 110V200', 'M370 260H400'],
  },
};

export default function Drawing({ k, tone = 'dark', label, className = '' }: { k: DrawingKey; tone?: 'dark' | 'light'; label?: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const [armed, setArmed] = useState(false);
  useEffect(() => setArmed(true), []);
  const art = ART[k];
  const cls = `ld ld-${tone} ${armed ? 'armed' : ''} ${inView ? 'in' : ''} ${className}`;
  return (
    <div ref={ref} className={cls} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid meet" className="block w-full h-full" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <g className="ld-s">{art.s.map((d, i) => <path key={i} d={d} pathLength={1} className="draw" style={{ transitionDelay: `${0.5 + (i % 12) * 0.05}s` }} />)}</g>
        <g className="ld-m">{art.m.map((d, i) => <path key={i} d={d} pathLength={1} className="draw" style={{ transitionDelay: `${i * 0.06}s` }} />)}</g>
        <g className="ld-f">{art.f.map((d, i) => <path key={i} d={d} pathLength={1} className="flow" />)}</g>
        {art.label?.map((l) => <text key={l.text} x={l.x} y={l.y} textAnchor="middle" className="ld-t">{l.text}</text>)}
      </svg>
    </div>
  );
}
