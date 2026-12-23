'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { WORDMARK } from './wordmark';
import styles from './opening.module.css';

// The opening: on black, the company lockup (the tower mark,
// ISLAND TOWER, and ELECTROMECHANICAL WORKS LLC beneath it, as in the
// logo). Then one horizontal aperture opens from the centre to show the
// hero that has been there all along, the lockup fades, and the headline
// rises (its timing lives in opening.module.css). The lockup holds for two
// seconds and the reveal is slow; about four in all.
//
// Phones get a slightly shorter version. Reduced motion, data saver, a
// #link or a page already scrolled: no intro. A hard refresh replays it;
// internal trips back home do not.
let played = false;

export default function Opening({ onDismiss: dismiss }: { onDismiss: () => void }) {
  const t = useTranslations('Era');
  const claimed = useRef(false);
  const [leaving, setLeaving] = useState(false);

  useLayoutEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if ((!claimed.current && played) || reduced.matches || location.hash || window.scrollY > 0) {
      dismiss();
      return;
    }
    // data saver: just fade the black away
    if (saveData) {
      played = true;
      setLeaving(true);
      const id = window.setTimeout(dismiss, 320);
      return () => window.clearTimeout(id);
    }
    claimed.current = true;
    played = true;
    // the headline waits for the aperture (see opening.module.css)
    document.documentElement.dataset.intro = '';

    // Let wheel, touch and keyboard input continue to the page normally.
    const events = ['wheel', 'touchmove', 'scroll', 'keydown', 'pagehide'];
    events.forEach((event) => window.addEventListener(event, dismiss, { passive: true }));
    reduced.addEventListener('change', dismiss);
    const timeout = window.setTimeout(dismiss, 4600);
    return () => {
      events.forEach((event) => window.removeEventListener(event, dismiss));
      reduced.removeEventListener('change', dismiss);
      window.clearTimeout(timeout);
    };
  }, [dismiss]);

  const { island, tower, y0, y1 } = WORDMARK;
  // the wordmark's ink box, so the second line can match its width exactly
  const inkW = tower.x1 - island.x0;
  const inkH = y1 - y0;

  return (
    <div
      className={`${styles.opening} it-opening ${leaving ? styles.leaving : ''}`}
      onAnimationEnd={(event) => { if (event.target === event.currentTarget) dismiss(); }}
    >
      <div className={styles.veil} aria-hidden="true" />
      <div className={styles.brand} dir="ltr" role="img" aria-label="Island Tower Electromechanical Works LLC">
        <span className={styles.mark} />
        <span className={styles.lockup}>
          <svg className={styles.name} viewBox={`${island.x0} ${y0} ${inkW} ${inkH}`} fill="currentColor" aria-hidden="true">
            <path transform={WORDMARK.transform} d={WORDMARK.d} />
          </svg>
          <svg className={styles.sub} viewBox={`0 0 ${inkW} 64`} fill="currentColor" aria-hidden="true">
            <text x="0" y="52" textLength={inkW} lengthAdjust="spacing">ELECTROMECHANICAL WORKS LLC</text>
          </svg>
        </span>
      </div>
      <button type="button" className={styles.skip} onClick={dismiss}>
        {t('skipIntro')} <span aria-hidden="true">→</span>
      </button>
    </div>
  );
}
