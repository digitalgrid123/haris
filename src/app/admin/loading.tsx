import styles from "./admin.module.css";

export default function AdminLoading() {
  return <section className={styles.inboxSkeleton} role="status" aria-label="Loading workspace" aria-busy="true"><div className={styles.skeletonHeading} aria-hidden="true" /><div className={styles.skeletonStats} aria-hidden="true"><i /><i /><i /></div><div className={styles.skeletonMessage} aria-hidden="true" /><div className={styles.skeletonMessage} aria-hidden="true" /></section>;
}
