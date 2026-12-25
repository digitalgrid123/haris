import Image from "next/image";

import { MotionText } from "@/components/motion/MotionText";
import { Arrow } from "@/components/ui/Arrow";
import styles from "./SelectedWork.module.css";
import Link from "next/link";
import { FrameMarkers } from "@/components/layout/FrameMarkers";

import { type WorkProject, workGroupOrder, workGroupSlug } from "@/config/work";
import { WorkFilter } from "./WorkFilter";
import { getPublishedProjects } from "@/server/services/projects";
import { projectPath } from "@/config/project-pages";
import { ProjectPreview } from "./ProjectPreview";
import { defaultHomeContent, type HomeContent } from "@/config/home-content";

export async function SelectedWork({ limit = 2, content, projects: suppliedProjects, safeFallback = false, filterable = false }: { limit?: number; content?: HomeContent; projects?: readonly WorkProject[]; safeFallback?: boolean; filterable?: boolean }) {
  const copy = content || defaultHomeContent;
  const catalog = suppliedProjects || await getPublishedProjects(safeFallback);
  const projects = content ? content.featuredProjects.split(",").flatMap(id => catalog.filter(project => project.id === id)) : catalog.slice(0, limit);
  const counts: Record<string, number> = {};
  for (const project of projects) if (project.group) counts[project.group] = (counts[project.group] || 0) + 1;
  const groups = Object.keys(counts).sort((a, b) => (workGroupOrder.indexOf(a) + 1 || 99) - (workGroupOrder.indexOf(b) + 1 || 99));
  const showFilter = filterable && groups.length > 1;
  return (
    <section id="work" aria-labelledby="work-title" className={styles.section}>
      <FrameMarkers />
      <div className={styles.heading} data-motion="heading"><p>{copy.workEyebrow}</p><h2 id="work-title"><MotionText text={copy.workTitle} /></h2><span>{copy.workDescription}</span></div>
      {projects.length === 0 && <div className={styles.empty}>
        <div className={styles.emptyArtwork} aria-hidden="true"><div><svg width="56" height="56" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><path d="M7 15V11a4 4 0 0 1 4-4h10l6 7h10a4 4 0 0 1 4 4v19a4 4 0 0 1-4 4H11a4 4 0 0 1-4-4V15Z" /><path d="M7 16h18M24 23v10m-5-5h10" /></svg></div><span>Thoughtfully made. Soon shared.</span></div>
        <div className={styles.emptyCopy}><span className={styles.emptyBadge}><i /> A collection in the making</span><h3>New work is on the way<span>.</span></h3><p>This space will hold the things I build and the stories behind them. In the meantime, let’s talk about what you have in mind.</p><div className={styles.emptyActions}><Link href="/#contact">Let’s talk <Arrow direction="up-right" /></Link><Link href="/about">A little about me <Arrow /></Link></div></div>
      </div>}
      {(() => { const list = <div className={styles.projects}>
        {projects.map((project, index) => (
          <article className={styles.card} key={project.id} data-motion="project" data-group={project.group ? workGroupSlug(project.group) : "other"}>
            <div className={styles.projectRail} aria-hidden="true"><span className={styles.projectNumber}><span data-project-number data-index={String(index + 1).padStart(2, "0")} /></span><span className={styles.projectLine} data-project-line /></div>
            <ProjectPreview project={project} />
            <div className={styles.content}>
              <div className={styles.projectIdentity} data-project-identity>{project.logo ? <span className={styles.projectLogo}><Image src={project.logo} alt={`${project.name} logo`} width={180} height={48} /></span> : <><span className={styles.projectMark}>{project.name.charAt(0).toLowerCase()}.</span><div><p>{project.name}</p><span>{project.category}</span></div></>}</div>
              <h3><MotionText text={`${project.name}: ${project.title}`} /></h3>
              <p className={styles.description}>{project.description}</p>
              <ul className={styles.tags} aria-label="Project categories">{project.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul>
              <div className={styles.cardBottom}><ul className={styles.disciplines} aria-label="Project disciplines">{project.disciplines.split("\u00b7").map((discipline) => <li key={discipline}>{discipline.trim()}</li>)}</ul><div className={styles.cardActions}><Link href={projectPath(project)} className={styles.projectLink} aria-label={`View ${project.name} project`}>View project <Arrow /></Link>{project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className={styles.liveLink}>Live site <Arrow direction="up-right" /></a>}</div></div>
            </div>
          </article>
        ))}
      </div>;
      return showFilter ? <WorkFilter groups={groups} counts={counts} total={projects.length}>{list}</WorkFilter> : list; })()}
      {projects.length < catalog.length && <Link href="/work" className={styles.allWorkLink}>{copy.workButton} <Arrow direction="up-right" /></Link>}
    </section>
  );
}
