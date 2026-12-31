import { BackLink } from "@/components/ui/BackLink";
import Image from "next/image";
import type { getPublishedProjects } from "@/server/services/projects";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { FrameMarkers } from "@/components/layout/FrameMarkers";
import { ProjectPreview } from "@/components/work/ProjectPreview";
import { DetailDashboard } from "@/components/work/DetailDashboard";
import styles from "@/app/work/[slug]/project.module.css";
import { ReferenceEmailInterface, ReferenceEmailScreen, referenceScreens } from "@/components/work/ReferenceEmailInterface";


export function ProjectView({project}: {project: Awaited<ReturnType<typeof getPublishedProjects>>[number]}) {
  const isReferenceStudy = project.id === "orbit";
  const hasShots = project.images.some(image => image.src);
  const fallback = project.kind === "dashboard" ? <DetailDashboard project={project} /> : <ProjectPreview project={project} />;
  const disciplines = project.disciplines.split("\u00b7").map((item) => item.trim());

  return (
    <>
      <Header />
      <main id="home" className={`container-shell ${styles.shell}`}>
        <section className={styles.intro} aria-labelledby="project-title">
          <FrameMarkers bottom />
          <div className={styles.summary}><div className={styles.back}><BackLink href="/work">All projects</BackLink></div><h1 id="project-title">{project.name}: {project.title}</h1>
          <p className={styles.description}>{project.description}</p><p className={`${styles.description} ${styles.detail}`}>{project.detail}</p>
          {(project.liveUrl || project.codeUrl) && <div className={styles.links}>{project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className={styles.primaryLink}>Visit live site ↗</a>}{project.codeUrl && <a href={project.codeUrl} target="_blank" rel="noopener noreferrer" className={styles.secondaryLink}>View code ↗</a>}</div>}
          <dl className={styles.facts}>
            <div><dt>Project Name</dt><dd>{project.liveUrl ? <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className={styles.factLink}>{project.name} ↗</a> : project.name}</dd></div>
            <div><dt>Project Type</dt><dd>{project.category}</dd></div>
            <div><dt>Industry</dt><dd><ul className={styles.chips}>{project.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul></dd></div>
            <div><dt>Scope of Work</dt><dd><ul className={styles.scope}>{disciplines.map((item) => <li key={item}>{item}</li>)}</ul></dd></div>
          </dl></div>
        </section>
        <section className={`${styles.hero} ${isReferenceStudy ? styles.referenceHero : ""}`} aria-label={project.name + " interface overview"}>
          {isReferenceStudy ? <ReferenceEmailInterface /> : hasShots ? <ProjectPreview project={project} /> : fallback}
        </section>
        <section className={styles.gallery} aria-label="Project interface gallery">
          <FrameMarkers bottom />
          {isReferenceStudy ? <>
            {referenceScreens.map((screen) => <figure key={screen.file}><ReferenceEmailScreen file={screen.file} alt={screen.alt} /><figcaption>{screen.caption}</figcaption></figure>)}
            <p className={styles.attribution}>Reference interface study: XEmailAudit artwork from <a href="https://www.aurangg.com/work/xemaildomain" target="_blank" rel="noreferrer">Aurangg</a>.</p>
          </> : hasShots ? project.images.slice(1).map((image, index) => <figure key={index}><Image src={image.src} alt={image.alt} width={1600} height={1000} quality={90} sizes="(max-width: 900px) 100vw, 80vw" style={{ width: "100%", height: "auto", borderRadius: 16, border: "1px solid var(--border)" }} /><figcaption>{image.caption}</figcaption></figure>) : <figure>{fallback}<figcaption>{project.name}</figcaption></figure>}
        </section>
      </main>
      <Footer />
    </>
  );
}
