import { BackLink } from "@/components/ui/BackLink";
import type { PageContent } from "@/config/page-cms";

import { Arrow } from "@/components/ui/Arrow";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { SelectedWork } from "@/components/work/SelectedWork";
import { ProjectPreview } from "@/components/work/ProjectPreview";
import { getPublishedProjects } from "@/server/services/projects";
import { defaultHomeContent } from "@/config/home-content";
import styles from "@/app/work/work.module.css";

export async function WorkView({ content }: { content: PageContent<"work"> }) {
  const projects = await getPublishedProjects();
  const firstProject = projects.find(project => project.id === content.featuredProjects.split(",")[0]);
  return (
    <>
      <Header />
      <main id="home" className={`container-shell ${styles.shell}`}>
        <section className={styles.banner} aria-labelledby="work-page-title">
          <div className={styles.bannerText}><p className={styles.badge}>{content.badge}</p><h1 id="work-page-title">{content.title} <Arrow /> {content.titleEnd}</h1><p>{content.description}</p><div><BackLink href="/">Back to home</BackLink></div></div>
          {firstProject && <div className={styles.bannerPreview} aria-hidden="true"><ProjectPreview project={firstProject} /></div>}
        </section>
        <SelectedWork filterable projects={projects} content={{ ...defaultHomeContent, featuredProjects: content.featuredProjects, workEyebrow: content.eyebrow, workTitle: content.heading, workDescription: content.note }} />
      </main>
      <Footer />
    </>
  );
}
