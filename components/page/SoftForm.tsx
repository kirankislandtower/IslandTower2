import styles from './soft-form.module.css';

// A large, out-of-focus curved form behind a section, like the soft grey
// shapes on a luxury property site: a close-up of a curved surface (the back
// of a chair, a pipe bend) far out of focus. Shaded bands, blurred, then
// multiplied into the cream so it reads as shadow, never as a graphic.
// `variant` picks the shape; `side` mirrors it. The parent must be
// positioned and clip its overflow.
// `tint="red"` mixes a little of the logo red into the greys: kept for one
// or two sections only, so it reads as an accent, not a theme.
const GREY = ['#9c9b96', '#e7e6e1', '#b6b5af', '#d2d1cb'];
const RED = ['#b98a86', '#f1dcd8', '#d27f7a', '#e0c4bf'];

export default function SoftForm({ variant = 'arc', side = 'right', tint = 'grey', className = '' }: { variant?: 'arc' | 'sweep'; side?: 'left' | 'right'; tint?: 'grey' | 'red'; className?: string }) {
  const [a, b, c, d] = tint === 'red' ? RED : GREY;
  return (
    <div aria-hidden="true" className={`${styles.form} ${styles[side]} ${className}`}>
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice">
        {variant === 'arc' ? (
          <g fill="none" strokeLinecap="round">
            <path d="M-80 1080 C 120 560, 420 240, 1080 170" stroke={a} strokeWidth="150" />
            <path d="M-40 1100 C 170 600, 460 300, 1100 250" stroke={b} strokeWidth="46" />
            <path d="M40 1120 C 250 680, 520 400, 1100 360" stroke={c} strokeWidth="110" />
            <path d="M160 1140 C 360 780, 600 520, 1100 500" stroke={d} strokeWidth="70" />
          </g>
        ) : (
          <g fill="none" strokeLinecap="round">
            <path d="M1080 -60 C 760 220, 820 560, 420 760 S -60 900, -120 1080" stroke={a} strokeWidth="170" />
            <path d="M1100 40 C 820 300, 880 620, 500 830 S 0 980, -80 1120" stroke={b} strokeWidth="52" />
            <path d="M1120 160 C 900 400, 940 700, 600 900 S 120 1060, 40 1160" stroke={c} strokeWidth="120" />
          </g>
        )}
      </svg>
    </div>
  );
}
