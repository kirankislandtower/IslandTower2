'use client';

import { useEffect, useRef } from 'react';
import { whenIdle } from '@/lib/idle';

type Props = { kind: 'elbow' | 'fan' | 'joint'; className: string };

export default function Part({ kind, className }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const dialRef = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let part: ReturnType<typeof import('./models').mount> | undefined;
    let frame = 0, visible = false, started = false, disposed = false;
    let x = 0, y = 0, targetX = 0, targetY = 0;
    const panel = canvas.closest('section');
    const dial = dialRef.current!;

    function follow(event: PointerEvent) {
      if (event.pointerType !== 'mouse') return;
      targetX = event.clientX / innerWidth - .5;
      targetY = event.clientY / innerHeight - .5;
      requestDraw();
    }
    function reset() {
      targetX = targetY = 0;
      requestDraw();
    }

    function draw() {
      frame = 0;
      if (!visible || !part) return;
      const { top, height, width } = canvas.getBoundingClientRect();
      if (!width || !height) return;
      const progress = motion.matches ? .63 : Math.min(1, Math.max(0, (innerHeight - top) / (innerHeight + height)));
      x += (targetX - x) * .14;
      y += (targetY - y) * .14;
      dial.style.transform = `rotate(${-32 * progress}deg)`;
      part.render(width, progress, x, y);
      if (!canvas.parentElement!.hasAttribute('data-ready')) canvas.parentElement!.setAttribute('data-ready', '');
      if (Math.abs(targetX - x) + Math.abs(targetY - y) > .002) requestDraw();
    }
    function requestDraw() {
      if (visible && !frame) frame = requestAnimationFrame(draw);
    }
    function detach() {
      window.removeEventListener('scroll', requestDraw);
      panel?.removeEventListener('pointermove', follow);
      panel?.removeEventListener('pointerleave', reset);
    }
    function sync() {
      detach();
      if (visible && !motion.matches) {
        window.addEventListener('scroll', requestDraw, { passive: true });
        panel?.addEventListener('pointermove', follow);
        panel?.addEventListener('pointerleave', reset);
      } else x = y = targetX = targetY = 0;
      requestDraw();
    }

    // Get the part ready well before it arrives: two screens ahead, in the
    // browser's idle time, with its shaders compiled in the background. It
    // only draws while it is on screen.
    async function start() {
      await whenIdle(2000);
      if (disposed) return;
      const { mount } = await import('./models');
      if (disposed) return;
      const mounted = mount(canvas, kind);
      await mounted.ready;
      if (disposed) { mounted.dispose(); return; }
      part = mounted;
      requestDraw();
    }
    const near = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || started) return;
      started = true;
      near.disconnect();
      start().catch(() => { if (!disposed) canvas.parentElement!.hidden = true; });
    }, { rootMargin: '200% 0px' });
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }, { rootMargin: '60px 0px' });
    const resize = new ResizeObserver(requestDraw);
    resize.observe(canvas);
    near.observe(canvas);
    observer.observe(canvas);
    motion.addEventListener('change', sync);
    return () => {
      disposed = true;
      resize.disconnect();
      near.disconnect();
      observer.disconnect();
      motion.removeEventListener('change', sync);
      detach();
      cancelAnimationFrame(frame);
      part?.dispose();
    };
  }, [kind]);

  return (
    <div aria-hidden="true" className={`relative pointer-events-none aspect-square opacity-0 data-[ready]:opacity-100 motion-safe:transition-opacity duration-500 ${className}`}>
      <div className="absolute -inset-[15%] bg-[radial-gradient(ellipse,rgba(139,176,204,.19),transparent_68%)]" />
      <svg ref={dialRef} viewBox="-100 -100 200 200" fill="none" stroke="currentColor" className="absolute inset-0 w-full h-full text-white">
        <circle r="91" strokeOpacity=".24" strokeWidth=".45" />
        <circle r="96" pathLength="120" strokeDasharray=".14 .86" strokeOpacity=".42" strokeWidth="2.4" />
        <circle r="96" pathLength="12" strokeDasharray=".025 .975" strokeOpacity=".72" strokeWidth="6" />
        <circle r="91" pathLength="100" strokeDasharray="12 88" stroke="#ff464b" strokeWidth="1" />
        <circle cx="91" cy="0" r="2" fill="#ff464b" stroke="none" />
      </svg>
      {/* soft shadow under the part: a plain gradient, not a live filter on the canvas */}
      <div className="absolute inset-x-[14%] top-[22%] bottom-[6%] translate-y-[12px] rounded-full bg-[radial-gradient(closest-side,rgba(0,0,0,.36),rgba(0,0,0,.14)_60%,transparent)]" />
      <canvas ref={ref} className="relative w-full aspect-square" />
    </div>
  );
}
