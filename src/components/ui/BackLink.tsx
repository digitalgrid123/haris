import Link from "next/link";
import styles from "./BackLink.module.css";

/** The one "go back" button of the site. The label names where it leads, for example "All posts". */
export function BackLink({ href, children, tone = "light", scroll }: { href: string; children: string; tone?: "light" | "dark"; scroll?: boolean }) {
  return (
    <Link href={href} scroll={scroll} className={styles.back} data-tone={tone}>
      <span className={styles.circle} aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M11 6l-6 6 6 6" /></svg></span>
      {children}
    </Link>
  );
}
