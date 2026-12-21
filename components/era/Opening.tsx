'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { WORDMARK } from './wordmark';
import styles from './opening.module.css';

// A hard refresh replays the opening. Internal trips back home do not.
let played = false;

export default function Opening() {
  const t = useTranslations('Era');
  const [visible, setVisible] = useState(true);
  const claimed = useRef(false);
  const dismiss = () => setVisible(false);

  useLayoutEffect(() => {
    if (!visible) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if ((!claimed.current && played) || reduced.matches || location.hash || window.scrollY > 0) {
      dismiss();
      return;
    }
    claimed.current = true;
    played = true;

    // Let wheel, touch and keyboard input continue to the page normally.
    const events = ['wheel', 'touchmove', 'scroll', 'keydown', 'pagehide'];
    events.forEach(event => window.addEventListener(event, dismiss, { passive: true }));
    reduced.addEventListener('change', dismiss);
    const timeout = window.setTimeout(dismiss, 4600);
    return () => {
      events.forEach(event => window.removeEventListener(event, dismiss));
      reduced.removeEventListener('change', dismiss);
      window.clearTimeout(timeout);
    };
  }, [visible]);

  if (!visible) return null;
  return (
    <div className={styles.opening} onAnimationEnd={event => {
      if (event.target === event.currentTarget) dismiss();
    }}>
      <div className={styles.brand} dir="ltr" aria-hidden="true">
        <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1.5" className={styles.orbit}>
          <path d="M15 25a43 43 0 0 1 70 0M85 75a43 43 0 0 1-70 0" />
        </svg>
        <span className={styles.mark} />
        <svg className={styles.name} viewBox="0 0 1560 200" fill="currentColor">
          <path transform={WORDMARK.transform} d={WORDMARK.d} />
        </svg>
      </div>
      <div className={styles.frame} aria-hidden="true">
        <span /><span /><span />
      </div>
      <button type="button" className={styles.skip} onClick={dismiss}>
        {t('skipIntro')} <span aria-hidden="true">→</span>
      </button>
    </div>
  );
}
