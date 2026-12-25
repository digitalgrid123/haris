"use client";

import Link from "next/link";
import styles from "./admin.module.css";
import { AdminIcon } from "@/components/admin/AdminIcon";

export default function AdminError({ reset }: { reset: () => void }) {
  return <section className={styles.errorPanel} role="alert"><span className={styles.panelIcon}><AdminIcon name="alert" size={26} /></span><p className={styles.eyebrow}>Connection interrupted</p><h1>Let’s try again<span>.</span></h1><p className={styles.muted}>The workspace could not load. Check your connection, then give it another try.</p><div className={styles.recoveryActions}><button className={styles.primaryButton} onClick={reset}>Try again</button><Link className={styles.secondaryButton} href="/">Back to portfolio</Link></div></section>;
}
