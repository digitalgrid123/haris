import type { PageContent } from "@/config/page-cms";
import { MotionText } from "@/components/motion/MotionText";
import Image from "next/image";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { FrameMarkers } from "@/components/layout/FrameMarkers";
import { ContactSection } from "@/components/contact/ContactSection";
import styles from "@/app/about/page.module.css";

export function AboutView({ content }: { content: PageContent<"about"> }) {
  const topics = [{title:'Industries',items:content.industries},{title:'Travelled to',items:content.travel},{title:'Interests',items:content.interests},{title:'Inspirations',items:content.inspirations}];
  return (
    <>
      <Header />
      <main id="home" className={`container-shell ${styles.shell}`}>
        <section className={styles.introSection} aria-labelledby="about-title">
          <FrameMarkers />
          <div className={styles.intro}>
            <div className={styles.copy}>
              <h1 id="about-title" data-motion="heading"><MotionText text={content.title} /></h1>
              <p>{content.lead}</p>
              <p>{content.biography}</p>
              <p>{content.philosophy}</p>
            </div>
            {content.portrait && <Image className={styles.portrait} src={content.portrait} alt={content.portraitAlt} width={240} height={320} sizes="(max-width: 640px) 180px, 240px" loading="eager" />}
          </div>
        </section>
        <section className={styles.details} aria-label="A little more about my work">
          <FrameMarkers />
          <div className={styles.grid}>
            {topics.map(({ title, items }) => (
              <div className={styles.card} key={title}>
                <h2>{title}</h2>
                <ul className={styles.tags}>{items.map((item, index) => <li key={item} data-tone={index % 9}>{item}</li>)}</ul>
              </div>
            ))}
          </div>
          <section className={styles.listening} aria-labelledby="listening-title">
            <h2 id="listening-title">{content.listeningTitle}</h2>
            {content.spotify && <iframe
              title={content.listeningTitle}
              src={content.spotify}
              width="100%"
              height="152"
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              allowFullScreen
              loading="lazy"
            />}
          </section>
        </section>
        <ContactSection />
      </main>
      <Footer />
    </>
  );
}
