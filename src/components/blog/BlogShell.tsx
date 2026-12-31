import Link from "next/link";
import type { ReactNode } from "react";
import { person } from "@/config/site";
import { currentYear } from "@/config/year";
import { getHomeContent } from "@/server/services/home-content";
import { profileLinks } from "@/server/seo/structured-data";
import styles from "./blog.module.css";

// The blog links to the portfolio; the portfolio deliberately has no link back to the blog.
export async function BlogShell({ children, progress = false }: { children: ReactNode; progress?: boolean }) {
  const links = await getHomeContent().then(profileLinks).catch(() => []);
  const label = (link: string) => (link.includes("linkedin") ? "LinkedIn" : link.includes("github") ? "GitHub" : "X");
  return (
    <div className={styles.page}>
      <a className={styles.skip} href="#blog-main">Skip to content</a>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <p className={styles.brand}><Link href="/" aria-label={`${person.fullName}, portfolio home`}>haris<span>.</span></Link><i aria-hidden="true">/</i><Link href="/blog">Blog</Link></p>
          <Link href="/work" className={styles.portfolio}>View my work</Link>
        </div>
        {progress && <div className={styles.progress} aria-hidden="true" />}
      </header>
      {children}
      <footer className={styles.footer}>
        <p>© {currentYear()} {person.fullName}</p>
        <nav aria-label="Footer"><Link href="/">Portfolio</Link><Link href="/about">About</Link><Link href="/#contact">Contact</Link>{links.map((link) => <a key={link} href={link} target="_blank" rel="me noopener noreferrer">{label(link)}</a>)}</nav>
      </footer>
    </div>
  );
}

export function PostDate({ iso }: { iso: string }) {
  return <time dateTime={iso}>{new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Karachi" }).format(new Date(iso))}</time>;
}
