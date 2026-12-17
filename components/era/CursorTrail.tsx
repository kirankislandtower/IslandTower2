'use client';

import { useEffect, useRef } from 'react';

// A fine line drawn behind the pointer as it moves over the banner, like a
// pen stroke: it follows the hand smoothly, thins and fades from its tail,
// and is gone a moment after the pointer stops. Mouse and pen only (on
// touch the finger scrolls), and the loop only runs while there is a line.
const LIFE = 900; // ms a point stays on screen
const COLOR = '214, 120, 92'; // warm copper, rgb

type Pt = { x: number; y: number; t: number };

export default function CursorTrail() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const host = canvas.parentElement!;

    let w = 0, h = 0;
    const fit = () => {
      const r = host.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width; h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(host);

    const pts: Pt[] = [];
    // The drawn tip eases toward the pointer, which smooths jittery hands
    let tip: { x: number; y: number } | null = null;
    let target: { x: number; y: number } | null = null;
    let raf = 0;

    const frame = (now: number) => {
      raf = 0;
      if (target) {
        tip = tip ? { x: tip.x + (target.x - tip.x) * 0.35, y: tip.y + (target.y - tip.y) * 0.35 } : { ...target };
        const last = pts[pts.length - 1];
        if (!last || Math.hypot(tip.x - last.x, tip.y - last.y) > 1.5) pts.push({ x: tip.x, y: tip.y, t: now });
      }
      while (pts.length && now - pts[0].t > LIFE) pts.shift();

      ctx.clearRect(0, 0, w, h);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      // Each piece is drawn as a smooth curve through the midpoints, its
      // width and strength set by its age
      for (let i = 1; i < pts.length - 1; i++) {
        const a = pts[i - 1], b = pts[i], c = pts[i + 1];
        const life = 1 - (now - b.t) / LIFE;
        if (life <= 0) continue;
        ctx.beginPath();
        ctx.moveTo((a.x + b.x) / 2, (a.y + b.y) / 2);
        ctx.quadraticCurveTo(b.x, b.y, (b.x + c.x) / 2, (b.y + c.y) / 2);
        ctx.strokeStyle = `rgba(${COLOR}, ${0.95 * life})`;
        ctx.lineWidth = 0.8 + 2 * life;
        ctx.stroke();
      }

      const settled = !target || (tip && Math.hypot(target.x - tip.x, target.y - tip.y) < 0.5);
      if (pts.length || !settled) raf = requestAnimationFrame(frame);
    };
    const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || document.documentElement.dataset.menu) return;
      const r = host.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      if (x < 0 || y < 0 || x > r.width || y > r.height) { target = null; tip = null; return; }
      target = { x, y };
      wake();
    };
    const onLeave = () => { target = null; tip = null; };
    window.addEventListener('pointermove', onMove, { passive: true });
    host.addEventListener('pointerleave', onLeave);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="absolute inset-0 w-full h-full pointer-events-none z-[1]" />;
}
