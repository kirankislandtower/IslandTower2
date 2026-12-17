'use client';

import { useEffect, useRef, useState } from 'react';

// Over a project picture the pointer becomes a red disc carrying a word
// ("View"), trailing a touch behind the hand. Only for a mouse or trackpad;
// touch screens and reduced motion keep the ordinary pointer.
export default function LxCursor() {
  const dot = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState('');
  const [on, setOn] = useState(false);

  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setOn(true);
    let x = -200, y = -200, tx = -200, ty = -200, raf = 0;
    const tick = () => {
      x += (tx - x) * 0.2;
      y += (ty - y) * 0.2;
      if (dot.current) dot.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.1 ? requestAnimationFrame(tick) : 0;
    };
    const onMove = (e: PointerEvent) => {
      tx = e.clientX; ty = e.clientY;
      const hit = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-cursor]');
      setLabel(hit ? hit.dataset.cursor ?? '' : '');
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const onLeave = () => setLabel('');
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  if (!on) return null;
  return (
    <div ref={dot} className="fixed top-0 left-0 z-[70] pointer-events-none" aria-hidden="true">
      <div
        className={`-translate-x-1/2 -translate-y-1/2 w-24 h-24 rounded-full bg-accent text-white flex items-center justify-center text-[15px] font-medium transition-[transform,opacity] duration-500 ease-[cubic-bezier(.16,1,.3,1)] ${label ? 'scale-100 opacity-100' : 'scale-0 opacity-0'}`}
      >
        {label}
      </div>
    </div>
  );
}
