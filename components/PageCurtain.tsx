'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { usePathname } from 'next/navigation';

// A page change from the menu: the cream sheet (same colour and logo mark as
// the open menu) settles over the links, the next page loads underneath, and
// the sheet lifts away to reveal it. Lives in the layout so it survives the
// route change. Started by window event 'it:curtain'; see EraNav.
type Phase = 'off' | 'cover' | 'lift';
export function showCurtain() {
  window.dispatchEvent(new Event('it:curtain'));
}

export default function PageCurtain() {
  const [phase, setPhase] = useState<Phase>('off');
  const pathname = usePathname();
  const from = useRef<string | null>(null);

  useEffect(() => {
    const on = () => { from.current = window.location.pathname; setPhase('cover'); };
    const restore = (event: PageTransitionEvent) => { if (event.persisted) setPhase('off'); };
    window.addEventListener('it:curtain', on);
    window.addEventListener('pageshow', restore);
    return () => {
      window.removeEventListener('it:curtain', on);
      window.removeEventListener('pageshow', restore);
    };
  }, []);

  // The new page is in: let it paint once, then lift the sheet
  useEffect(() => {
    if (phase !== 'cover') return;
    let id = 0;
    const lift = () => { id = requestAnimationFrame(() => { id = requestAnimationFrame(() => setPhase('lift')); }); };
    if (from.current !== null && pathname !== from.current) lift();
    // never leave the visitor stuck behind the sheet
    const guard = window.setTimeout(() => setPhase('lift'), 1800);
    return () => { cancelAnimationFrame(id); clearTimeout(guard); };
  }, [pathname, phase]);

  if (phase === 'off') return null;
  return (
    <div
      aria-hidden="true"
      onTransitionEnd={(e) => { if (phase === 'lift' && e.target === e.currentTarget) setPhase('off'); }}
      className="fixed inset-0 z-[70] bg-muted pointer-events-none [animation:curtain-in_.38s_cubic-bezier(.22,1,.36,1)_both]"
      style={{
        transform: phase === 'lift' ? 'translateY(-100%)' : 'translateY(0)',
        transition: 'transform .95s cubic-bezier(.76,0,.24,1)',
        borderBottomLeftRadius: phase === 'lift' ? '50% 6vw' : 0,
        borderBottomRightRadius: phase === 'lift' ? '50% 6vw' : 0,
      }}
    >
      <style>{'@keyframes curtain-in{from{opacity:0}to{opacity:1}}'}</style>
      {/* the same faint mark, in the same place, as in the open menu */}
      <div className="absolute end-[4%] bottom-[6%] h-[34vh] lg:end-auto lg:start-[49%] lg:bottom-auto lg:top-[20%] lg:h-[56vh] aspect-[770/925] opacity-[0.035]">
        <Image src="/images/logo/island-tower-mark.png" alt="" fill sizes="(min-width: 1024px) 30vw, 40vw" className="object-contain" />
      </div>
    </div>
  );
}
