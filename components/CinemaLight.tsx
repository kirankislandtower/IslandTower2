import styles from './cinema-light.module.css';

// Cinematic light over the whole site: soft, out-of-focus window light
// falling across the page, as if from a tall window beside it, with one long
// curved shadow. Both are pre-blurred images of faint warm darks, so they
// show on the cream grounds and all but vanish on dark sections. They drift
// and turn slowly with the scroll: transform only, no script, no live blur.
export default function CinemaLight() {
  return (
    <div aria-hidden="true" className={styles.light}>
      <div className={styles.beams} />
      <div className={styles.curve} />
    </div>
  );
}
