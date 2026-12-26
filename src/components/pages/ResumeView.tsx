import { getPublishedProjects } from "@/server/services/projects";
import type { PageContent } from "@/config/page-cms";
import { Arrow } from "@/components/ui/Arrow";
import Image from "next/image";
import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { FrameMarkers } from "@/components/layout/FrameMarkers";
import styles from "@/app/resume/page.module.css";

export async function ResumeView({ content }: { content: PageContent<"resume"> }) {
  const projects = await getPublishedProjects();
  const visibleEntries = (section: PageContent<"resume">["sections"][number]) => section.entries.filter(entry => (entry.projectId ? projects.some(project => project.id === entry.projectId) : entry.enabled));
  return (
    <>
      <Header />
      <main id="home" className={`container-shell ${styles.shell}`}>
        <div className={styles.profileFrame}>
          <FrameMarkers />
          <section className={styles.profile} aria-labelledby="resume-name">
            <div className={styles.portrait}>
              {content.portrait && <Image src={content.portrait} alt={content.portraitAlt} width={220} height={220} loading="eager" />}
              <span>{content.experience}</span>
            </div>
            <div><p className={styles.kicker}>{content.kicker}</p><h1 id="resume-name">{content.name}</h1><p className={styles.role}>{content.role}</p></div>
          </section>
        </div>
        <div className={styles.sections}>
          {content.sections.filter(section => section.enabled && visibleEntries(section).length > 0).map((section) => (
            <div className={styles.sectionFrame} key={section.title}>
              <FrameMarkers />
              <section className={styles.panel} aria-label={section.title}>
                <h2>{section.title}</h2>
                {visibleEntries(section).map((entry) => (
                  <div className={styles.row} key={`${entry.title}-${entry.date}-${entry.subtitle}`}>
                    <p className={styles.date}>{entry.date}</p>
                    <div className={styles.body}>
                      <h3>{entry.title}</h3>
                      <p className={styles.subtitle}>{entry.subtitle}</p>
                      {section.title === "Projects" || section.title === "Work Experience" ? <ul className={styles.descriptionList}><li>{entry.description}</li></ul> : <p className={styles.description}>{entry.description}</p>}
                      {entry.tags.length > 0 && <ul className={styles.tags}>{entry.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul>}
                    </div>
                  </div>
                ))}
                {section.title === "Projects" && <Link className={styles.workLink} href="/work">Explore selected work <Arrow direction="up-right" /></Link>}
              </section>
            </div>
          ))}
          <div className={styles.sectionFrame}>
            <FrameMarkers />
            <section className={`${styles.panel} ${styles.skillsPanel}`} aria-labelledby="skills-title">
              <h2 id="skills-title">Skills</h2>
              {content.skills.filter(group => group.enabled).map((group) => <div className={styles.row} key={group.title}><h3 className={styles.skillTitle}>{group.title}</h3><ul className={styles.tags}>{group.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul></div>)}
            </section>
          </div>
          <div className={styles.sectionFrame}>
            <FrameMarkers bottom />
            <section className={`${styles.panel} ${styles.interestsPanel}`} aria-labelledby="interests-title"><h2 id="interests-title">Interests</h2><ul className={styles.tags}>{content.interests.map((tag) => <li key={tag}>{tag}</li>)}</ul></section>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
