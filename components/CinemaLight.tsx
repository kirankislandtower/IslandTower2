import styles from './cinema-light.module.css';

// Cinematic light over the whole site: soft, out-of-focus window light
// falling across the page, as if from a tall window beside it, with one long
// curved shadow. It multiplies, so it only shows on the cream grounds; dark
// sections and photographs keep their own light. It drifts and turns slowly
// with the scroll. No script: a fixed layer and a CSS scroll timeline.
export default function CinemaLight() {
  return (
    <div aria-hidden="true" className={styles.light}>
      <div className={styles.beams} />
      <div className={styles.curve} />
    </div>
  );
}
