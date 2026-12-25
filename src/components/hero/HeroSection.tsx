import { MotionText } from "@/components/motion/MotionText";

import { Arrow } from "@/components/ui/Arrow";
import { defaultHomeContent, type HomeContent } from "@/config/home-content";
import Link from "next/link";
import { HeroPortrait } from "./HeroPortrait";
import styles from "./HeroSection.module.css";

export function HeroSection({ content = defaultHomeContent }: { content?: HomeContent }) {
  return (
    <section aria-labelledby="hero-name" className="rounded-[2.5rem] border border-border bg-surface p-6 sm:p-10">
      <div className={styles.layout} data-motion="hero">
        <div className={styles.introduction}>
          <p className={styles.chip}>{content.heroChip}</p>
          <h1 id="hero-name" className={styles.title}><MotionText text={content.role} /></h1>
          <p className={styles.description}>{content.heroDescription}</p>
          <Link href="#contact" className={styles.button}>
            {content.heroButton} <Arrow />
          </Link>
        </div>
        <div className={styles.portraitPlacement}>
          <div className={styles.portraitContainer}><HeroPortrait alt={content.portraitAlt} name={content.name} monochrome={content.portraitMonochrome} color={content.portraitColor} /></div>
          <div className={styles.signature} aria-hidden="true" data-motion-reveal><span>{content.name}</span><svg className={styles.signatureArrow} width="140" height="64" viewBox="0 0 140 64" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path pathLength={1} d="M8 24c9 13 26 18 25 6-1-10-14-5-8 5 10 17 40 20 62 7 12-7 20-17 24-29" /><path pathLength={1} d="M99 17l13-6 5 13" /></svg></div>
          <span className={styles.experienceBadge}>{content.experience}</span>
        </div>
      </div>
    </section>
  );
}
