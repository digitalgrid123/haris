import type { PageContent } from "@/config/page-cms";
import { MotionText } from "@/components/motion/MotionText";
import Image from "next/image";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { FrameMarkers } from "@/components/layout/FrameMarkers";
import { PhotoGallery } from "@/components/photos/PhotoGallery";
import styles from "@/app/photos/page.module.css";

export function PhotosView({ content }: { content: PageContent<"photos"> }) {
  return (
    <>
      <Header />
      <main id="home" className={`container-shell ${styles.shell}`}>
        <section className={styles.bannerFrame} aria-labelledby="photos-title">
          <FrameMarkers />
          <div className={styles.banner}>
            <h1 id="photos-title" data-motion="heading"><MotionText text={content.title} /></h1>
            {content.mascot && <Image className={styles.mascot} src={content.mascot} alt="" width={256} height={282} loading="eager" />}
            <p className={styles.caption}>{content.caption}</p>
            <div className={styles.fade} aria-hidden="true" />
          </div>
        </section>
        <section className={styles.gallerySection} aria-label="Photo gallery preview">
          <FrameMarkers />
          <PhotoGallery photos={content.items} />
        </section>
      </main>
      <Footer />
    </>
  );
}
