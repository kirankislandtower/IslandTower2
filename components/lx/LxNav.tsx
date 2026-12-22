'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, m as motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import LocaleSwitcher from '../LocaleSwitcher';
import { EASE } from './kit';

// The bar: the wordmark on the start side, and on the end side the red
// "Let's talk" and a Menu button. It slides away while reading down and
// comes back on the way up. Menu opens a full-screen panel with the pages
// set very large, the contact details and the language beside them.
export default function LxNav({ onTalk }: { onTalk: () => void }) {
  const t = useTranslations('Home3.nav');
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const pathname = usePathname();
  const firstLink = useRef<HTMLAnchorElement>(null);
  const menuBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - lastY) < 6) return;
      setHidden(y > lastY && y > window.innerHeight * 0.6);
      lastY = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (open) {
      window.__lenis?.stop();
      document.body.style.overflow = 'hidden';
      const id = setTimeout(() => firstLink.current?.focus(), 350);
      const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
      window.addEventListener('keydown', onKey);
      return () => { clearTimeout(id); window.removeEventListener('keydown', onKey); };
    }
    window.__lenis?.start();
    document.body.style.overflow = '';
  }, [open]);

  const close = () => { setOpen(false); menuBtn.current?.focus(); };

  const links = [
    { href: '/', label: t('home') },
    { href: '/services', label: t('services') },
    { href: '/projects', label: t('projects') },
    { href: '/about', label: t('about') },
    { href: '/news', label: t('insights') },
    { href: '/careers', label: t('careers') },
    { href: '/contact', label: t('contact') },
  ];

  return (
    <>
      <motion.header
        className="fixed top-0 inset-x-0 z-50 px-4 md:px-8 pt-4 md:pt-6 flex items-center justify-between pointer-events-none"
        animate={{ y: hidden && !open ? '-140%' : '0%' }}
        transition={{ duration: 0.6, ease: EASE }}
      >
        <Link href="/" className="pointer-events-auto flex items-center h-11 focus-ring rounded-[6px]" aria-label="Island Tower, home">
          <Image src="/images/logo/island-tower-logo-dark.png" alt="Island Tower" width={267} height={39} priority className={`h-[18px] md:h-[21px] w-auto transition-[filter] duration-500 ${open ? 'invert' : ''}`} />
        </Link>
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={onTalk}
            className="hidden sm:inline-flex items-center gap-2 h-11 px-5 rounded-full bg-accent text-white text-[15px] font-medium hover:bg-[#b91c1c] active:scale-[0.97] transition-[background-color,transform] cursor-pointer focus-ring"
          >
            {t('talk')}
          </button>
          <button
            ref={menuBtn}
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="lx-menu"
            className={`inline-flex items-center gap-3 h-11 px-5 rounded-full text-[15px] font-medium active:scale-[0.97] transition-[background-color,color,transform] duration-300 cursor-pointer focus-ring ${open ? 'bg-white text-[#0e0f11]' : 'bg-[#0e0f11] text-white hover:bg-[#2a2c30]'}`}
          >
            <span>{open ? t('close') : t('menu')}</span>
            <span className="relative w-3.5 h-3.5" aria-hidden="true">
              <span className={`absolute left-0 w-full h-[1.5px] bg-current rounded-full transition-transform duration-300 ${open ? 'top-1/2 rotate-45' : 'top-[3px]'}`} />
              <span className={`absolute left-0 w-full h-[1.5px] bg-current rounded-full transition-transform duration-300 ${open ? 'top-1/2 -rotate-45' : 'bottom-[3px]'}`} />
            </span>
          </button>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="lx-menu"
            role="dialog"
            aria-modal="true"
            aria-label={t('menu')}
            data-lenis-prevent
            className="fixed inset-0 z-40 bg-[#0e0f11] text-white overflow-y-auto"
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.8, ease: EASE }}
          >
            <div className="min-h-full px-4 md:px-8 pt-28 md:pt-32 pb-8 grid lg:grid-cols-12 gap-x-8 gap-y-14">
              <nav className="lg:col-span-8" aria-label={t('menu')}>
                <ul>
                  {links.map((l, i) => {
                    const on = l.href === '/' ? pathname === '/' : pathname.startsWith(l.href);
                    return (
                      <li key={l.href} className="overflow-hidden">
                        <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} transition={{ duration: 0.9, delay: 0.25 + i * 0.05, ease: EASE }}>
                          <Link
                            ref={i === 0 ? firstLink : undefined}
                            href={l.href}
                            onClick={() => setOpen(false)}
                            aria-current={on ? 'page' : undefined}
                            className="group inline-flex items-center gap-4 font-medium tracking-[-0.045em] leading-[1.02] text-[13vw] sm:text-[9vw] lg:text-[5.6vw] focus-ring rounded-[8px]"
                          >
                            <span className={`w-3 h-3 md:w-4 md:h-4 rounded-full bg-accent transition-transform duration-500 ${on ? 'scale-100' : 'scale-0 group-hover:scale-100'}`} aria-hidden="true" />
                            <span className={`transition-[color,transform] duration-500 group-hover:translate-x-2 rtl:group-hover:-translate-x-2 ${on ? 'text-white' : 'text-white/55 group-hover:text-white'}`}>{l.label}</span>
                          </Link>
                        </motion.div>
                      </li>
                    );
                  })}
                </ul>
              </nav>
              <motion.div
                className="lg:col-span-4 flex flex-col justify-end gap-10 text-[17px]"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 0.55, ease: EASE }}
              >
                <div>
                  <p className="text-white/60">{t('reach')}</p>
                  <p className="mt-3"><a href="mailto:info@islandtoweruae.ae" className="hover:text-accent transition-colors focus-ring">info@islandtoweruae.ae</a></p>
                  <p className="mt-1" dir="ltr"><a href="tel:+97142573677" className="hover:text-accent transition-colors focus-ring">+971 4 257 3677</a></p>
                </div>
                <div>
                  <p className="text-white/60">{t('follow')}</p>
                  <p className="mt-3"><a href="https://www.linkedin.com/company/island-tower-electromech/posts/" target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors focus-ring">LinkedIn</a></p>
                </div>
                <div className="flex items-center justify-between gap-6">
                  <LocaleSwitcher isScrolled variant="plain" />
                  <button type="button" onClick={() => { setOpen(false); onTalk(); }} className="inline-flex items-center h-11 px-5 rounded-full bg-accent text-white font-medium hover:bg-[#b91c1c] transition-colors cursor-pointer focus-ring">
                    {t('talk')}
                  </button>
                </div>
              </motion.div>
            </div>
            <button type="button" onClick={close} className="sr-only focus:not-sr-only">{t('close')}</button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
