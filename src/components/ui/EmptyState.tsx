import Link from "next/link";
import type { ReactNode } from "react";
import { Arrow } from "./Arrow";
import styles from "./EmptyState.module.css";

const icons = {
  work: <><path d="M7 15V11a4 4 0 0 1 4-4h10l6 7h10a4 4 0 0 1 4 4v19a4 4 0 0 1-4 4H11a4 4 0 0 1-4-4V15Z" /><path d="M7 16h18M24 23v10m-5-5h10" /></>,
  photos: <><rect x="7" y="7" width="34" height="34" rx="6" /><circle cx="17" cy="17" r="3" /><path d="m7 33 10-10 9 9 6-6 9 9" /></>,
  article: <><path d="M37 21v-9a5 5 0 0 0-5-5H14a5 5 0 0 0-5 5v24a5 5 0 0 0 5 5h9" /><path d="M16 16h14M16 23h9" /><path d="m28 41 1.5-6.5L39 25a3.5 3.5 0 0 1 5 5l-9.5 9.500L28 41Z" /></>,
  lost: <><circle cx="24" cy="24" r="17" /><path d="m31 17-4.5 9.500L17 31l4.5-9.500L31 17Z" /></>,
};

type Action = { href: string; label: string };
type Props = { icon: keyof typeof icons; note: string; badge: string; title: string; heading?: "h1" | "h2" | "h3"; children: ReactNode; primary: Action; secondary?: Action };

/** One look for every "nothing here yet" and "not found" moment on the public site. */
export function EmptyState({ icon, note, badge, title, heading: Heading = "h2", children, primary, secondary }: Props) {
  return (
    <section className={styles.empty} aria-label={title}>
      <div className={styles.artwork} aria-hidden="true">
        <div><svg width="60" height="60" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">{icons[icon]}</svg></div>
        <span>{note}</span>
      </div>
      <div className={styles.copy}>
        <p className={styles.badge}><i aria-hidden="true" />{badge}</p>
        <Heading>{title}<span>.</span></Heading>
        <p>{children}</p>
        <div className={styles.actions}>
          <Link href={primary.href}>{primary.label} <Arrow /></Link>
          {secondary && <Link href={secondary.href}>{secondary.label}</Link>}
        </div>
      </div>
    </section>
  );
}
