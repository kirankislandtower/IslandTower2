'use client';

import { useEffect, useRef } from 'react';
import { useReducedMotion } from '@/components/era/kit';

export default function PipeBackdrop() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const el = canvas.current!;
    const host = el.parentElement!;
    const slot = host.parentElement!.querySelector<HTMLElement>('[data-valve]')!;
    let model: ReturnType<typeof import('./Valve').mountValve> | undefined;
    let frame = 0, visible = false, disposed = false, started = false;
    function draw() {
      frame = 0;
      if (!model || !visible) return;
      const { width, top, height } = slot.getBoundingClientRect();
      const size = el.clientWidth;
      if (reduce) {
        el.style.top = `${top - host.getBoundingClientRect().top}px`;
        el.style.width = `${width}px`;
        model.draw(width, -.32);
        return;
      }
      const center = innerHeight / 2;
      const offset = top + height / 2 - center;
      const distance = Math.abs(offset) / center;
      // Follow the space between the figures, then recede behind the page.
      const focus = Math.max(0, 1 - Math.max(0, distance - .22) / .65);
      const shift = Math.max(-center * .65, Math.min(center * .65, offset));
      const drift = Math.max(0, Math.min(1, distance - .7));
      const phase = offset / innerHeight;
      const x = drift * innerWidth * .3 * Math.sin(phase);
      const y = shift * (1 - drift) + drift * center * .46 * Math.cos(phase);
      const scale = width / size;
      const angle = -.32 - phase * 2.1;
      el.style.opacity = String(.13 + focus * .87);
      el.style.transform = `translate(${x}px, calc(-50% + ${y}px)) scale(${scale * (1.45 - .45 * focus)})`;
      model.draw(size, angle);
    }
    function schedule() {
      if (visible && !frame) frame = requestAnimationFrame(draw);
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible) return;
      if (!started) {
        started = true;
        import('./Valve').then(({ mountValve }) => {
          if (disposed) return;
          model = mountValve(el);
          slot.hidden = false;
          schedule();
        }).catch(() => {
          if (!disposed) slot.hidden = true;
        });
      }
      schedule();
    });
    observer.observe(host);
    const resize = new ResizeObserver(schedule);
    resize.observe(host);
    resize.observe(slot);
    if (!reduce) window.addEventListener('scroll', schedule, { passive: true });
    return () => {
      disposed = true;
      observer.disconnect();
      resize.disconnect();
      window.removeEventListener('scroll', schedule);
      cancelAnimationFrame(frame);
      el.removeAttribute('style');
      model?.dispose();
    };
  }, [reduce]);

  return (
    <div aria-hidden="true" className="absolute inset-0 -z-10 pointer-events-none overflow-clip">
      <canvas ref={canvas} className="sticky top-[50vh] mx-auto block w-[min(92vw,74svh)] aspect-square opacity-0 motion-reduce:absolute motion-reduce:inset-x-0 motion-reduce:opacity-100" />
    </div>
  );
}
