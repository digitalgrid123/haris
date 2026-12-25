import { MotionText } from "@/components/motion/MotionText";
import { ContactForm } from "./ContactForm";
import { FrameMarkers } from "@/components/layout/FrameMarkers";
import styles from "./ContactSection.module.css";
import type { HomeContent } from "@/config/home-content";
import { getHomeContent } from "@/server/services/home-content";

export async function ContactSection({ content: suppliedContent }: { content?: HomeContent }) {
  const content = suppliedContent || await getHomeContent();
  return (
    <section id="contact" aria-labelledby="contact-title" className={styles.section}>
      <FrameMarkers bottom />
      <div className={styles.heading}><p>{content.contactEyebrow}</p><h2 id="contact-title" data-motion="heading"><MotionText text={content.contactTitle} /></h2></div>
      <div className={styles.layout}>
        <div className={styles.note}>
          <div className={styles.identity}><span aria-hidden="true">{content.name.charAt(0).toLowerCase()}.</span><div><p>{content.name}</p><span>{content.role}</span></div></div>
          <h3>{content.contactNoteTitle}</h3>
          <p>{content.contactNote}</p>
          <span className={styles.noteCaption}>{content.contactCaption}</span>
        </div>
        <ContactForm title={content.formTitle} description={content.formDescription} buttonLabel={content.formButton} namePlaceholder={content.formNamePlaceholder} emailPlaceholder={content.formEmailPlaceholder} messagePlaceholder={content.formMessagePlaceholder} />
      </div>
    </section>
  );
}
