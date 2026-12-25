import styles from "../admin.module.css";

export default function HomepageEditorLoading() {
  return <section className={styles.editorSkeleton} aria-busy="true" role="status" aria-label="Loading content editor"><div aria-hidden="true" /><div aria-hidden="true" /><div aria-hidden="true" /></section>;
}
