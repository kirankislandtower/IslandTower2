'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, m as motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { Link, usePathname, useRouter } from '@/i18n/navigation';
import LocaleSwitcher from '../LocaleSwitcher';
import { EASE, BrandLogo } from './kit';
import { showCurtain } from '../PageCurtain';

// The panel's drop: slow out of the bar, quick through the middle, soft landing
const DROP = { duration: 1, ease: [0.76, 0, 0.24, 1] as [number, number, number, number] };

export default function EraNav({ onQuote, transparent = false }: { onQuote: () => void; transparent?: boolean }) {
  const t = useTranslations('Home3.nav');
  const e = useTranslations('Era.nav');
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
  const pathname = usePathname();
  const overlay = transparent && !open && !solid;
  const navTop = ['/', '/about', '/services', '/projects'].includes(pathname) ? 'top-4 md:top-5' : 'top-3 md:top-4';
  const menuBtn = useRef<HTMLButtonElement>(null);
  const first = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    let anchor = 0;
    const on = () => {
      const y = Math.max(0, Math.min(window.scrollY, document.documentElement.scrollHeight - window.innerHeight));
      setSolid(y > 48);
      // Ignore small reversals from trackpads and mobile overscroll.
      if (y <= 12 || Math.abs(y - anchor) >= 10) {
        setHidden(y > 12 && y > anchor);
        anchor = y;
      }
    };
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  // Tells heavy scenes (the hero's 3D city) to stop drawing while the menu is
  // open or a page change is under way
  const root = () => document.documentElement.dataset;
  useEffect(() => {
    if (open) root().menu = 'open';
    else if (root().menu === 'open') delete root().menu;
  }, [open]);
  useEffect(() => () => { delete document.documentElement.dataset.menu; }, []);
  const fallback = useRef<number>();
  useEffect(() => {
    const reset = () => {
      window.clearTimeout(fallback.current);
      delete document.documentElement.dataset.menu;
      setOpen(false);
    };
    window.addEventListener('pageshow', reset);
    return () => {
      window.clearTimeout(fallback.current);
      window.removeEventListener('pageshow', reset);
    };
  }, [pathname]);

  // Let Link start immediately. If the client router stalls, use the
  // localized URL already rendered on the anchor for a document request.
  const go = (ev: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || ev.button !== 0) return;
    window.clearTimeout(fallback.current);
    setOpen(false);
    if (pathname === href) return;
    const destination = ev.currentTarget.href;
    const from = window.location.href;
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) showCurtain();
    fallback.current = window.setTimeout(() => {
      if (window.location.href === from) window.location.assign(destination);
    }, 3000);
  };
  // Fetch the main pages as soon as the visitor reaches for the menu
  const router = useRouter();
  const warm = () => [...main, ...more].forEach((l) => router.prefetch(l.href));

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    window.__lenis?.stop();
    document.body.style.overflow = 'hidden';
    const id = setTimeout(() => first.current?.focus(), 900);
    const onKey = (ev: KeyboardEvent) => { if (ev.key === 'Escape') { setOpen(false); menuBtn.current?.focus(); } };
    window.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(id);
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
      window.__lenis?.start();
    };
  }, [open]);

  const main = [
    { href: '/', label: t('home') },
    { href: '/about', label: t('about') },
    { href: '/services', label: t('services') },
    { href: '/projects', label: t('projects') },
  ];
  const more = [
    { href: '/news', label: t('insights') },
    { href: '/careers', label: t('careers') },
    { href: '/contact', label: t('contact') },
  ];
  const isOn = (h: string) => (h === '/' ? pathname === '/' : pathname.startsWith(h) || (h === '/services' && pathname.startsWith('/industries/')));

  return (
    <>
      <header className={`fixed ${navTop} inset-x-3 md:inset-x-8 z-50 rounded-2xl transition-[transform,background-color] duration-300 ease-out motion-reduce:transition-none focus-within:translate-y-0 ${hidden && !open ? '-translate-y-[calc(100%+2rem)]' : 'translate-y-0'} ${overlay ? 'bg-transparent [&_a[dir]]:hidden [&_button]:border-white/40 [&_button>span]:border-white/40' : solid && !open ? 'bg-background/95 shadow-sm backdrop-blur-md' : 'bg-muted'}`}>
        <div className={`h-[56px] md:h-[60px] px-3 md:px-5 grid grid-cols-[1fr_auto_1fr] items-center ${overlay ? "text-white" : "text-foreground"}`}>
          <button
            ref={menuBtn}
            aria-label={open ? t('close') : t('menu')}
            type="button"
            onClick={() => { warm(); setOpen((v) => !v); }}
            onPointerEnter={warm}
            onFocus={warm}
            aria-expanded={open}
            aria-controls="era-menu"
            className="justify-self-start inline-flex items-center gap-3 h-11 cursor-pointer focus-ring rounded-full group"
          >
            <span className="w-11 h-11 rounded-full border border-foreground/40 flex items-center justify-center transition-colors group-hover:bg-foreground group-hover:text-white" aria-hidden="true">
              <span className="relative w-4 h-3">
                <span className={`absolute left-0 w-full h-px bg-current transition-transform duration-300 ${open ? 'top-1/2 rotate-45' : 'top-0'}`} />
                <span className={`absolute left-0 w-full h-px bg-current top-1/2 transition-opacity ${open ? 'opacity-0' : ''}`} />
                <span className={`absolute left-0 w-full h-px bg-current transition-transform duration-300 ${open ? 'top-1/2 -rotate-45' : 'bottom-0'}`} />
              </span>
            </span>
            <span className="hidden sm:inline text-[13px] font-medium tracking-[0.1em] uppercase">{open ? t('close') : t('menu')}</span>
          </button>

          <Link href="/" className="focus-ring rounded-[6px] px-3 py-2" aria-label="Island Tower, home">
            <BrandLogo priority className="w-auto !h-[17px] md:!h-[19px]" />
          </Link>

          <div className="justify-self-end flex items-center gap-6">
            <a href="tel:+97142573677" dir="ltr" className="hidden xl:inline text-[14px] tracking-[0.04em] hover:text-muted-foreground transition-colors focus-ring">+971 4 257 3677</a>
            <button
              type="button"
              onClick={onQuote}
              className="hidden md:inline-flex items-center h-11 px-6 rounded-full border border-foreground/40 type-action hover:bg-foreground hover:text-white transition-colors cursor-pointer focus-ring"
            >
              {e('quote')}
            </button>
            <a href="tel:+97142573677" aria-label="+971 4 257 3677" className="md:hidden w-11 h-11 rounded-full bg-foreground text-white flex items-center justify-center focus-ring">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2" /></svg>
            </a>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            key="veil"
            aria-hidden="true"
            className="fixed inset-0 z-40 bg-foreground/45"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.6, delay: 0.35 } }}
            transition={{ duration: 0.7 }}
            onClick={() => setOpen(false)}
          />
        )}
        {open && (
          // The bar grows into the menu: a rounded panel, the same colour as
          // the bar, slides down from behind it inside the same frame
          <motion.div
            key="panel"
            id="era-menu"
            role="dialog"
            aria-modal="true"
            aria-label={t('menu')}
            className={`fixed ${navTop} inset-x-3 bottom-3 md:inset-x-8 md:bottom-4 z-40 rounded-2xl overflow-hidden pointer-events-none`}
            initial={{ opacity: 1 }}
            exit={{ opacity: 1, transition: { duration: DROP.duration } }}
          >
          <motion.div
            data-lenis-prevent
            className="relative h-full rounded-2xl bg-muted text-foreground overflow-y-auto pointer-events-auto"
            initial={{ y: '-100%' }}
            animate={{ y: 0 }}
            exit={{ y: '-100%', transition: { ...DROP, delay: 0.1 } }}
            transition={DROP}
          >
            {/* The Island Tower mark, faint, in the open space beside the links */}
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute end-[4%] bottom-[6%] h-[34vh] lg:end-auto lg:start-[49%] lg:bottom-auto lg:top-[20%] lg:h-[56vh] aspect-[770/925] opacity-[0.035]"
              initial={{ y: 24 }}
              animate={{ y: 0 }}
              transition={{ duration: 1.2, delay: 0.5, ease: EASE }}
            >
              <Image src="/images/logo/island-tower-mark.png" alt="" fill sizes="(min-width: 1024px) 30vw, 40vw" className="object-contain" />
            </motion.div>
            <div className="relative min-h-full px-5 md:px-[4.5vw] pt-28 md:pt-36 pb-8 grid lg:grid-cols-12 gap-x-10 gap-y-7 md:gap-y-14">
              <nav className="lg:col-span-7" aria-label={t('menu')}>
                <ul>
                  {main.map((l, i) => (
                    <li key={l.href} className="overflow-hidden">
                      <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} transition={{ duration: 0.9, delay: 0.5 + i * 0.07, ease: EASE }}>
                        <Link
                          ref={i === 0 ? first : undefined}
                          href={l.href}
                          onClick={(ev) => go(ev, l.href)}
                          aria-current={isOn(l.href) ? 'page' : undefined}
                          className={`type-display uppercase text-[12vw] sm:text-[9vw] lg:text-[5.9vw] leading-[1.02] transition-colors focus-ring rounded-[6px] ${isOn(l.href) ? 'text-muted-foreground underline decoration-accent decoration-2 underline-offset-8' : 'hover:text-muted-foreground'}`}
                        >
                          {l.label}
                        </Link>
                      </motion.div>
                    </li>
                  ))}
                </ul>
              </nav>
              <motion.div
                className="lg:col-span-4 lg:col-start-9 flex flex-col justify-end gap-5 md:gap-10"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.75, ease: EASE }}
              >
                <ul className="flex flex-col gap-3 text-[16px] tracking-[0.08em] uppercase">
                  {more.map((l) => (
                    <li key={l.href}><Link href={l.href} aria-current={isOn(l.href) ? 'page' : undefined} onClick={(ev) => go(ev, l.href)} className="aria-[current=page]:underline decoration-accent underline-offset-4 hover:text-muted-foreground transition-colors focus-ring">{l.label}</Link></li>
                  ))}
                </ul>
                <div className="text-[16px] leading-[1.7]">
                  <p className="text-foreground/60">{t('reach')}</p>
                  <p><a href="mailto:info@islandtoweruae.ae" className="hover:text-muted-foreground transition-colors focus-ring">info@islandtoweruae.ae</a></p>
                  <p dir="ltr" className="text-start rtl:text-end"><a href="tel:+97142573677" className="hover:text-muted-foreground transition-colors focus-ring">+971 4 257 3677</a></p>
                </div>
                <div className="flex items-center justify-between gap-6">
                  <LocaleSwitcher isScrolled variant="plain-dark" />
                  <button type="button" onClick={() => { setOpen(false); onQuote(); }} className="inline-flex items-center h-12 px-7 rounded-full bg-foreground text-white type-action hover:bg-muted-foreground transition-colors cursor-pointer focus-ring">
                    {e('quote')}
                  </button>
                </div>
              </motion.div>
            </div>
          </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
