import styles from './soft-form.module.css';

// A large, out-of-focus curved form behind a section, like the soft grey
// shapes on a luxury property site: a close-up of a curved surface far out of
// focus. The shapes are pre-blurred transparent images
// (public/images/light/soft-*.webp, rendered from the original curves with
// the blur baked in), so nothing is filtered, masked or blended live. The
// fade toward the section's edges is a plain gradient in the section's own
// colour, layered over the shape: `ground` names that colour (the page
// background by default). `variant` picks the shape; `side` mirrors it;
// `tint="red"` mixes a little of the logo red into the greys, kept for one or
// two sections only. The parent must be positioned and clip its overflow.
const GROUND = { background: 'var(--color-background)', muted: 'var(--color-muted)', card: 'var(--color-card)' };

export default function SoftForm({ variant = 'arc', side = 'right', tint = 'grey', ground = 'background', className = '' }: { variant?: 'arc' | 'sweep'; side?: 'left' | 'right'; tint?: 'grey' | 'red'; ground?: keyof typeof GROUND; className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`${styles.form} ${styles[side]} ${className}`}
      style={{ ['--ground' as string]: GROUND[ground], ['--shape' as string]: `url(/images/light/soft-${variant}-${tint}.webp)` }}
    />
  );
}
