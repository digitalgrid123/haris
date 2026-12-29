"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { MaskIcon } from "@/components/ui/MaskIcon";
import styles from "./Header.module.css";

export function Header() {
  const pathname = usePathname();
  const [isCompact, setIsCompact] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const activeSection = pathname === "/" ? "home" : pathname === "/work" || pathname.startsWith("/work/") ? "work" : pathname === "/about" ? "about" : pathname === "/resume" ? "resume" : pathname === "/photos" ? "photos" : undefined;

  useEffect(() => {
    let previousY = Math.max(0, window.scrollY);
    let travel = 0;
    let compact = false;
    let visible: boolean | undefined;

    let pending = 0;
    function scheduleUpdate() {
      if (!pending) pending = requestAnimationFrame(() => { pending = 0; handleScroll(); });
    }

    function handleScroll() {
      const portfolio = document.getElementById("home");
      const bounds = portfolio?.getBoundingClientRect();
      const cover = document.getElementById("opening-cover");
      const coverVisible = Boolean(cover && !cover.hidden);
      const nextVisible = !coverVisible && Boolean(bounds && bounds.top < window.innerHeight && bounds.bottom > 0);
      if (nextVisible !== visible) {
        visible = nextVisible;
        setIsVisible(nextVisible);
      }

      const currentY = Math.max(0, window.scrollY);
      const delta = currentY - previousY;
      previousY = currentY;
      travel = Math.sign(delta) === Math.sign(travel) ? travel + delta : delta;
      const nextCompact = currentY <= 48 ? false : Math.abs(travel) >= 12 ? travel > 0 : compact;

      if (nextCompact !== compact) {
        compact = nextCompact;
        setIsCompact(nextCompact);
      }
    }

    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    scheduleUpdate();
    return () => {
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      cancelAnimationFrame(pending);
    };
  }, [pathname]);

  return (
    <header className={styles.header} data-visible={isVisible}>
      <nav aria-label="Main navigation" className={styles.navigation} data-compact={isCompact}>
        <ul className={styles.list}>
          <li>
            <Link href="/" scroll={pathname !== "/"} onClick={(event) => { if (pathname !== "/") return; event.preventDefault(); const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches; document.getElementById("home")?.scrollIntoView({ behavior: reduced ? "instant" : "smooth" }); }} aria-label="Home" aria-current={activeSection === "home" ? "page" : undefined} title="Home" className={`${styles.item} ${activeSection === "home" ? styles.active : ""}`}>
              <MaskIcon src="/icons/reference-home.svg" className={styles.icon} />
              <span className={styles.label}><span>Home</span></span>
            </Link>
          </li>
          <li>
            <Link prefetch={true} href="/work" aria-current={activeSection === "work" ? "page" : undefined} className={`${styles.item} ${activeSection === "work" ? styles.active : ""}`} title="Work" aria-label="Work">
              <MaskIcon src="/icons/reference-work.svg" className={styles.icon} />
              <span className={styles.label}><span>Work</span></span>
            </Link>
          </li>
          <li>
            <Link prefetch={true} href="/about" aria-current={activeSection === "about" ? "page" : undefined} className={`${styles.item} ${activeSection === "about" ? styles.active : ""}`} title="About" aria-label="About">
              <Image src="/icons/haris-about-headphones-v2.svg" alt="" width={24} height={24} className={styles.icon} />
              <span className={styles.label}><span>About</span></span>
            </Link>
          </li>
          <li>
            <Link prefetch={true} href="/photos" aria-current={activeSection === "photos" ? "page" : undefined} className={`${styles.item} ${activeSection === "photos" ? styles.active : ""}`} title="Photos" aria-label="Photos">
              <MaskIcon src="/icons/reference-photos.svg" className={styles.icon} />
              <span className={styles.label}><span>Photos</span></span>
            </Link>
          </li>
          <li>
            <Link prefetch={true} href="/resume" aria-current={activeSection === "resume" ? "page" : undefined} className={`${styles.item} ${activeSection === "resume" ? styles.active : ""}`} title="Resume" aria-label="Resume">
              <MaskIcon src="/icons/reference-resume.svg" className={styles.icon} />
              <span className={styles.label}><span>Resume</span></span>
            </Link>
          </li>
          <li className={styles.contactItem}>
            <div className={styles.contactClip}>
              <Link href={pathname === "/" || pathname === "/about" || pathname.startsWith("/services/") ? "#contact" : "/#contact"} className={`${styles.item} ${styles.contact}`}>
                Get in touch
              </Link>
            </div>
          </li>
        </ul>
      </nav>
    </header>
  );
}
