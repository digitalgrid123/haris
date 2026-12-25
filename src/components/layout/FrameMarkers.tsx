import styles from "./FrameMarkers.module.css";

export function FrameMarkers({ bottom = false }: { bottom?: boolean }) {
  return (
    <div aria-hidden="true" className={styles.markers}>
      <span className={styles.topLeft} />
      <span className={styles.topRight} />
      {bottom && <><span className={styles.bottomLeft} /><span className={styles.bottomRight} /></>}
    </div>
  );
}
