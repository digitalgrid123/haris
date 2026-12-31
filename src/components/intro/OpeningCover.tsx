"use client";

import { MotionText } from "@/components/motion/MotionText";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { MaskIcon } from "@/components/ui/MaskIcon";
import { useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { currentYear } from "@/config/year";
import styles from "./OpeningCover.module.css";

export function OpeningCover({ title = "HARRIS", year = String(currentYear()), loading = false }: { title?: string; year?: string; loading?: boolean }) {
  const coverRef = useRef<HTMLElement>(null);
  const pathname = usePathname();
  const initialPath = useRef(pathname);
  const dismissed = useRef(false);

  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const draw = (selector: string) => gsap.utils.toArray<SVGPathElement>(`${selector} path`);
      const strokes = [...draw(`.${styles.flourish}`), ...draw(`.${styles.arrow}`), ...draw(`.${styles.star}`)];
      gsap.set(strokes, { strokeDasharray: 1, strokeDashoffset: 1 });
      const timeline = gsap.timeline({ defaults: { ease: "power3.out", duration: 0.85 } });
      timeline.to(draw(`.${styles.arrow}`)[0], { strokeDashoffset: 0, duration: 0.9, ease: "power2.inOut" }, 0.25)
        .to(draw(`.${styles.arrow}`)[1], { strokeDashoffset: 0, duration: 0.3, ease: "power2.out" }, 1.1)
        .to(draw(`.${styles.flourish}`), { strokeDashoffset: 0, duration: 0.45, stagger: 0.08, ease: "power2.out" }, 0.45)
        .to(draw(`.${styles.star}`), { strokeDashoffset: 0, duration: 0.3, stagger: 0.07, ease: "power2.out" }, 0.6)
        .from(`.${styles.star}`, { rotation: -120, scale: 0.5, duration: 1, ease: "expo.out" }, 0.6)
        .from(`.${styles.year}`, { scale: 0.6, rotation: 10, opacity: 0, duration: 0.8, ease: "back.out(1.7)", clearProps: "transform,opacity" }, 1.05)
        .set(strokes, { clearProps: "strokeDasharray,strokeDashoffset" })
        .to(`.${styles.star}`, { rotation: "+=360", duration: 24, ease: "none", repeat: -1 });
    });
    return () => media.revert();
  }, { scope: coverRef });

  useLayoutEffect(() => {
    const cover = coverRef.current;
    if (!cover || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      if (cover.hidden) return;
      const progress = Math.min(1, Math.max(0, window.scrollY / cover.offsetHeight));
      cover.style.setProperty("--cover-opacity", String(1 - progress * 1.3));
      cover.style.setProperty("--cover-shift", `${progress * 140}px`);
      cover.style.setProperty("--arch-scale", String(1 + progress * 0.12));
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    window.addEventListener("scroll", onScroll, { passive: true });
    update();
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  useLayoutEffect(() => {
    if (pathname !== initialPath.current) dismissed.current = true;
    if (dismissed.current) {
      if (coverRef.current) coverRef.current.hidden = true;
      return;
    }
    const previousRestoration = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    window.scrollTo({ top: 0, behavior: "instant" });

    function dismissPassedCover() {
      const cover = coverRef.current;
      if (loading || !cover || cover.hidden || cover.getBoundingClientRect().bottom > 1) return;

      // Remove the intro from the scroll range without moving the visible content.
      const height = cover.getBoundingClientRect().height;
      const scrollTop = window.scrollY;
      cover.hidden = true;
      dismissed.current = true;
      window.scrollTo({ top: Math.max(0, scrollTop - height), behavior: "instant" });
    }

    function handlePageShow(event: PageTransitionEvent) {
      if (event.persisted && coverRef.current) {
        dismissed.current = true;
        coverRef.current.hidden = true;
      }
    }
    window.addEventListener("scroll", dismissPassedCover, { passive: true });
    window.addEventListener("pageshow", handlePageShow);
    const frame = requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: "instant" });
    });
    return () => {
      window.removeEventListener("scroll", dismissPassedCover);
      window.removeEventListener("pageshow", handlePageShow);
      cancelAnimationFrame(frame);
      window.history.scrollRestoration = previousRestoration;
    };
  }, [loading, pathname]);

  return (
    <section id="opening-cover" ref={coverRef} className={styles.cover} aria-labelledby="cover-title">
      <div className={styles.arch} aria-hidden="true" />
      <div className={styles.composition}>
        <div className={styles.titleRow}>
          <svg className={styles.flourish} aria-hidden="true" width="84" height="64" viewBox="0 0 84 64" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path pathLength={1} d="M40 51c-3-15-2-32 8-36 6-3 12 0 13 6-2-8 2-14 8-13 4 0 5 3 4 6" />
            <path pathLength={1} d="M32 42c-3-10-10-20-16-27" />
            <path pathLength={1} d="M31 30l-7-15" />
            <path pathLength={1} d="M27 48l-12-7" />
            <path pathLength={1} d="M23 56c-7-1-14 0-20 2" />
          </svg>
          <h2 id="cover-title" className={styles.title}><MotionText text={title} /></h2>
          <svg className={styles.star} aria-hidden="true" width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path pathLength={1} d="m20 5-1 30" />
            <path pathLength={1} d="M5 20l30-1" />
            <path pathLength={1} d="M10 9l20 23" />
            <path pathLength={1} d="M9 30 31 9" />
          </svg>
        </div>
        <div className={styles.yearRow}>
          <svg className={styles.arrow} aria-hidden="true" viewBox="0 0 420 32" preserveAspectRatio="xMaxYMid slice" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path pathLength={1} d="M3 16.5c112-1 249 .8 408-.5" />
            <path pathLength={1} d="m401 6 11 10-11 10" />
          </svg>
          <span className={styles.year} suppressHydrationWarning>{year}</span>
        </div>
      </div>
      {loading ? <span className={styles.scrollCue} role="status">Preparing your visit…</span> : <a
        href="#home"
        className={styles.scrollCue}
        onClick={(event) => {
          event.preventDefault();
          const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          document.getElementById("home")?.scrollIntoView({ behavior: reducedMotion ? "instant" : "smooth" });
        }}
      >
        <span>Scroll down<br />to view</span>
        <MaskIcon src="/icons/cover-scroll.svg" size={20} height={40} className={styles.scrollArrow} />
      </a>}
    </section>
  );
}
