'use client';

import { useEffect, useRef } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import './featured-projects.css';

// Featured projects, after the Services section on Home. From the approved
// handoff (IslandTower-FeaturedProjects-Handoff): on desktop a pinned stage
// where three sector cards turn over with the scroll; on phones, and with
// reduced motion, plain cards that stack as they pass. Plain DOM work on one
// passive scroll listener, no animation library.
//
// The three photos are illustrative, not Island Tower jobs: replace them
// with approved site photos (or label them) before this goes live.
const PHOTOS = ['/images/featured-projects/cooling.webp', '/images/featured-projects/mep.webp', '/images/featured-projects/infra.webp'];
// Where each card leads: its part of the Services page (district cooling, MEP, infrastructure)
const LINKS = ['/services#district-cooling', '/services#mep', '/services#infrastructure'];

type Item = { a: string; b: string; short: string; service: string; desc: string; line: string };

export default function FeaturedProjects() {
  const t = useTranslations('Featured');
  const rtl = useLocale() === 'ar';
  const items = t.raw('items') as Item[];
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const q = <T extends Element>(s: string) => root.querySelector<T>(s)!;
    const track = q<HTMLElement>('[data-it-track]');
    const stage = q<HTMLElement>('.stage');
    const cards = Array.from(root.querySelectorAll<HTMLElement>('[data-layer]'));
    const backs = Array.from(root.querySelectorAll<HTMLElement>('.back'));
    const steps = Array.from(root.querySelectorAll<HTMLButtonElement>('.step'));
    const count = q<HTMLElement>('.count');
    const meta = q<HTMLElement>('.meta');
    const stack = q<HTMLElement>('.cards');
    const number = q<HTMLElement>('[data-it-number]');
    const service = q<HTMLElement>('[data-it-service]');
    const desc = q<HTMLElement>('[data-it-desc]');
    const simple = matchMedia('(max-width:760px), (max-height:590px), (prefers-reduced-motion:reduce)');
    const clamp = (n: number, min = 0, max = 1) => Math.min(max, Math.max(min, n));
    const smooth = (n: number) => n * n * (3 - 2 * n);
    // the right-hand text slides in from the far side: right in English, left in Arabic
    const from = rtl ? -48 : 48;
    let active = -1;
    let scheduled = false;
    let frame = 0;
    let watching = false;
    const events = new AbortController();

    function render() {
      scheduled = false;
      if (simple.matches || !watching || track.offsetHeight === 0) return;
      const travel = Math.max(1, track.offsetHeight - stage.offsetHeight);
      const progress = clamp(-track.getBoundingClientRect().top / travel);
      // Each project holds for reading; the cards move only between holds
      const position = smooth(clamp((progress - 0.12) / 0.28)) + smooth(clamp((progress - 0.6) / 0.28));
      const selected = Math.min(2, Math.round(position));
      cards.forEach((card, i) => {
        const delta = i - position;
        const dist = Math.abs(delta);
        card.style.transform = `translate3d(0,${delta * (delta > 0 ? 88 : 75)}%,0) rotate(${delta * 3.5}deg) scale(${Math.max(0.84, 1 - dist * 0.11)})`;
        card.style.opacity = String(clamp((1 - dist) / 0.28));
        card.style.zIndex = String(delta >= 0 ? 20 + i : 10 + i);
        card.style.pointerEvents = selected === i ? 'auto' : 'none';
        card.setAttribute('aria-hidden', String(selected !== i));
        // only the card in front can be reached with the keyboard
        card.querySelector('a')?.setAttribute('tabindex', selected === i ? '0' : '-1');
      });
      // the photo behind crossfades to the next one, with a little parallax
      const base = Math.min(2, Math.floor(position));
      const fraction = position - base;
      backs.forEach((bg, i) => {
        bg.style.opacity = String(i === base ? 1 : i === base + 1 ? fraction : 0);
        bg.style.zIndex = String(-5 + i);
        bg.style.transform = `scale(${1.05 + Math.abs(i - position) * 0.065}) translateY(${(i - position) * 1.8}%)`;
      });
      stack.style.setProperty('--stack-opacity', String(clamp(1 - Math.abs(position - selected) * 3)));
      const delta = position - selected;
      count.style.opacity = String(clamp(1 - Math.abs(delta) * 0.65));
      count.style.transform = `translateY(${-delta * 14}px)`;

      if (selected !== active) {
        const before = active;
        active = selected;
        number.textContent = `0${active + 1}`;
        service.textContent = items[active].service;
        desc.textContent = items[active].desc;
        if (before !== -1) {
          meta.querySelectorAll<HTMLElement>('.meta-line').forEach((line, i) => {
            line.getAnimations().forEach((a) => a.cancel());
            line.animate([
              { transform: `translate3d(${from}px,10px,0)`, opacity: 0, clipPath: rtl ? 'inset(0 12% 0 0)' : 'inset(0 0 0 12%)' },
              { transform: 'translate3d(0,0,0)', opacity: 1, clipPath: 'inset(0 0 0 0)' },
            ], { duration: 1200, delay: i * 190, easing: 'cubic-bezier(.42,0,.25,1)', fill: 'both' });
          });
        }
        steps.forEach((s, i) => {
          s.classList.toggle('active', i === active);
          s.setAttribute('aria-current', i === active ? 'true' : 'false');
        });
      }
    }
    const requestRender = () => {
      if (!scheduled) { scheduled = true; frame = requestAnimationFrame(render); }
    };

    // Only listen to the scroll while the stage is near the screen
    const near = new IntersectionObserver(([e]) => {
      watching = e.isIntersecting;
      if (watching) requestRender();
    }, { rootMargin: '50% 0px' });
    near.observe(track);
    window.addEventListener('scroll', requestRender, { passive: true, signal: events.signal });
    window.addEventListener('resize', requestRender, { passive: true, signal: events.signal });
    simple.addEventListener('change', requestRender);

    // The dots: glide to each project's reading hold, with the site's own smooth scroll
    steps.forEach((btn, i) => btn.addEventListener('click', () => {
      const travel = track.offsetHeight - stage.offsetHeight;
      const top = window.scrollY + track.getBoundingClientRect().top + travel * [0.05, 0.5, 0.95][i];
      if (window.__lenis) window.__lenis.scrollTo(top);
      else window.scrollTo({ top, behavior: 'smooth' });
    }, { signal: events.signal }));

    // Phones: each card settles in as it arrives
    let cardsSeen: IntersectionObserver | undefined;
    const phone = q<HTMLElement>('.mobile');
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
      phone.classList.add('motion-ready');
      cardsSeen = new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) { e.target.classList.add('seen'); cardsSeen?.unobserve(e.target); }
        });
      }, { threshold: 0.25 });
      phone.querySelectorAll('article').forEach((a) => cardsSeen?.observe(a));
    }

    return () => {
      events.abort();
      simple.removeEventListener('change', requestRender);
      cancelAnimationFrame(frame);
      near.disconnect();
      cardsSeen?.disconnect();
      meta.querySelectorAll('.meta-line').forEach((line) => line.getAnimations().forEach((a) => a.cancel()));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rtl]);

  return (
    <section className="it-featured" ref={rootRef} aria-labelledby="featured-title">
      <div className="intro">
        <div>
          <p className="eyebrow">{t('eyebrow')}</p>
          <h2 id="featured-title">{t('l1')}<br />{t('l2')}</h2>
        </div>
        <div>
          <p>{t('intro')}</p>
          <span className="hint">{t('hint')}</span>
        </div>
      </div>

      {/* Desktop: the pinned stage */}
      <div className="track" data-it-track="">
        <div className="stage">
          {PHOTOS.map((src, i) => (
            <div key={src} aria-hidden="true" className={`back${i === 0 ? ' active' : ''}`} style={{ backgroundImage: `url(${src.replace(".webp", "-soft.webp")})` }} />
          ))}
          <div className="stage-top">
            <span>{t('stageStart')}</span>
            <span>{t('stageEnd')}</span>
          </div>
          <div className="content">
            <div className="count">
              <span data-it-number="">01</span>
              <small> / 03</small>
              <div className="steps">
                {items.map((it, i) => (
                  <button key={it.short} type="button" className={`step${i === 0 ? ' active' : ''}`} aria-current={i === 0 ? 'true' : 'false'} aria-label={it.short} />
                ))}
              </div>
            </div>
            <div className="cards">
              {items.map((it, i) => (
                <article key={it.short} className="card" data-layer={i} aria-hidden={i === 0 ? undefined : 'true'}>
                  <Link href={LINKS[i]} className="card-link" tabIndex={i === 0 ? 0 : -1}>
                    {/* lazy: phones never show the stage, so never fetch these */}
                    <div className="card-media">
                      <img src={PHOTOS[i]} alt={`${it.short}, ${t('illustrative')}`} width={830} height={465} loading="lazy" decoding="async" />
                    </div>
                    <div className="card-bottom">
                      <h3>{it.a}<br />{it.b}</h3>
                      <span className="go">{t('view')} <span aria-hidden="true">→</span></span>
                    </div>
                  </Link>
                </article>
              ))}
            </div>
            <aside className="meta" aria-live="polite">
              <div className="meta-line">
                <span className="label">{t('service')}</span>
                <strong data-it-service="">{items[0].service}</strong>
              </div>
              <div className="meta-line">
                <span className="label">{t('location')}</span>
                <strong>{t('uae')}</strong>
              </div>
              <div className="meta-line">
                <p data-it-desc="">{items[0].desc}</p>
              </div>
            </aside>
          </div>
          <div className="meter">
            <span>{t('scroll')}</span>
          </div>
        </div>
      </div>

      {/* Phones and reduced motion: cards that stack as they pass */}
      <div className="mobile">
        <div className="mobile-kicker">
          <span>{t('kicker')}</span>
          <span>{t('kickerEnd')}</span>
        </div>
        {items.map((it, i) => (
          <article key={it.short}>
            <Link href={LINKS[i]} className="card-link">
              <div className="mobile-media">
                <img src={PHOTOS[i]} alt={`${it.short}, ${t('illustrative')}`} width={830} height={465} loading="lazy" decoding="async" />
              </div>
              <div className="text">
                <small>0{i + 1} / {t('uaeShort')}</small>
                <h3>{it.short}</h3>
                <p>{it.line}</p>
                <span className="go">{t('view')} <span aria-hidden="true">→</span></span>
              </div>
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}
