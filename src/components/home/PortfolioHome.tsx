import type { HomeContent } from "@/config/home-content";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { FrameMarkers } from "@/components/layout/FrameMarkers";
import { HeroSection } from "@/components/hero/HeroSection";
import { SelectedWork } from "@/components/work/SelectedWork";
import { ServicesSection } from "@/components/home/ServicesSection";
import { ContactSection } from "@/components/contact/ContactSection";
import styles from "@/app/page.module.css";

export function PortfolioHome({ content }: { content: HomeContent }) {
  return <><Header /><main><div id="home" className={`container-shell ${styles.shell}`}><div className={styles.main}><div className={styles.frame}><FrameMarkers /><HeroSection content={content} /></div></div><SelectedWork content={content} safeFallback /><ServicesSection /><ContactSection content={content} /></div></main><Footer content={content} /></>;
}
