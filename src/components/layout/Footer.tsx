import Link from "next/link";
import { getHomeContent } from "@/server/services/home-content";
import type { HomeContent } from "@/config/home-content";
import { withCurrentYear } from "@/config/year";
import { FrameMarkers } from "./FrameMarkers";
import styles from "./Footer.module.css";

export async function Footer({ copyright, content: suppliedContent }: { copyright?: string; content?: HomeContent }) {
  const content = suppliedContent || await getHomeContent();
  return (
    <footer className={styles.footer}>
      <div className={`container-shell ${styles.inner}`}>
        <FrameMarkers />
        <div>
          <Link href="/" className={styles.brand}>{content.footerBrand}</Link>
          <p className={styles.copyright}>{withCurrentYear(copyright || content.footerText)}</p>
        </div>
        <div className={styles.socials} aria-label="Social profiles and contact">
          {content.footerX && <a href={content.footerX} target="_blank" rel="noopener noreferrer" aria-label="X profile">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3 3h5l13 18h-5L3 3Zm0 18L10 13M14 11l7-8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </a>}
          {content.footerLinkedIn && <a href={content.footerLinkedIn} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn profile">
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20 3H4a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1V4a1 1 0 0 0-1-1ZM8 18H5.5V9.5H8V18ZM6.75 8.3a1.45 1.45 0 1 1 0-2.9 1.45 1.45 0 0 1 0 2.9ZM18.5 18H16v-4.1c0-1.1-.2-2-1.4-2s-1.6.8-1.6 2V18h-2.5V9.5h2.4v1.2h.1c.4-.7 1.2-1.4 2.5-1.4 2.6 0 3 1.7 3 3.8V18Z" /></svg>
          </a>}
          {content.footerGitHub && <a href={content.footerGitHub} target="_blank" rel="noopener noreferrer" aria-label="GitHub profile">
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02a9.56 9.56 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" /></svg>
          </a>}
          <Link href="/#contact" aria-label={`Contact ${content.name}`}>
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8" /><path d="M16 8v6c0 3 5 3 5-2a9 9 0 1 0-4.5 7.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
          </Link>
        </div>
      </div>
    </footer>
  );
}
