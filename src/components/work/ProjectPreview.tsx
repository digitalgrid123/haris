import Image from "next/image";

import { Arrow } from "@/components/ui/Arrow";
import type { WorkProject } from "@/config/work";
import styles from "./SelectedWork.module.css";

type Shot = { src: string; alt: string; caption?: string };

export function ProjectPreview({ project }: { project: WorkProject & { images?: readonly Shot[] } }) {
  const shot = project.images?.find(image => image.src);
  if (shot) return (
    <div className={`${styles.preview} ${styles.shotPreview}`} data-project={project.id}>
      <div className={styles.shotFrame}><Image src={shot.src} alt={shot.alt || `${project.name} screenshot`} fill quality={90} sizes="(max-width: 992px) 100vw, 60vw" className={styles.shotImage} /></div>
    </div>
  );
  return (
    <div className={styles.preview} data-variant={project.kind} data-project={project.id} role="img" aria-label={`Illustrative ${project.name} ${project.category.toLowerCase()} preview. All interface data is fictional.`}>
      {project.kind === "mobile" ? (
        <div className={styles.phones} aria-hidden="true">
          {["Overview", "Activity", "Your goals"].map((screen, index) => (
            <div className={styles.phone} key={screen}><div className={styles.phoneNotch} /><p>{project.name.toLowerCase()}.</p><h4>{screen}</h4><span>Sample balance</span><strong>{["2,840", "1,260", "4,200"][index]}</strong><div className={styles.mobileChart}>{[30, 70, 45, 85, 60, 95].map((height, bar) => <i key={bar} style={{ height: `${height}%` }} />)}</div><span>This month</span><div className={styles.phoneLine} /><div className={styles.phoneLine} /><div className={styles.phoneLine} /></div>
          ))}
        </div>
      ) : (
        <div className={styles.window} aria-hidden="true">
          <div className={styles.windowBar}><span /><span /><span /><p>{project.name.toLowerCase()} / concept preview</p></div>
          {project.kind === "dashboard" ? (
            <div className={styles.dashboard}>
              <div className={styles.sidebar}><strong>{project.name.charAt(0).toLowerCase()}.</strong><span>Overview</span><span>{project.id === "careboard" ? "Schedule" : "Projects"}</span><span>Activity</span><span>Settings</span></div>
              <div className={styles.dashboardContent}>
                <p className={styles.mockEyebrow}>YOUR WORKSPACE</p><h4>{project.id === "careboard" ? "Your day, at a glance." : "Good morning."}</h4>
                <div className={styles.metrics}><div><span>{project.id === "careboard" ? "Appointments" : "In progress"}</span><strong>12</strong></div><div><span>This week</span><strong>08</strong></div></div>
                <div className={styles.chart}><p>Weekly activity</p><div className={styles.bars}>{[30, 48, 38, 72, 55, 88, 66, 44, 78, 58, 95, 76].map((height, index) => <span key={index} style={{ height: `${height}%` }} />)}</div><div className={styles.chartDays}><span>Mon</span><span>Wed</span><span>Fri</span><span>Sun</span></div></div>
                <div className={styles.mockRow}><span>{project.id === "careboard" ? "Morning schedule" : "Website exploration"}</span><i>In progress</i></div><div className={styles.mockRow}><span>Weekly overview</span><i>Review</i></div>
              </div>
            </div>
          ) : project.kind === "store" ? (
            <div className={styles.store}>
              <div className={styles.studioNav}><strong>{project.name.toLowerCase()}.</strong><span>Discover</span><span>Bag (0)</span></div>
              <p className={styles.mockEyebrow}>A LITTLE BETTER, EVERY DAY</p><h4>{project.id === "table" ? "Made fresh.\nMade for you." : "Less, but\nbetter."}</h4>
              <div className={styles.productGrid}>{["Everyday favorite", "Something new", "The essentials", "A thoughtful choice"].map((product, index) => <div key={product}><div className={styles.productArt} data-food={project.id === "table"}><span style={{ rotate: `${index * 12 - 15}deg` }} /></div><p>{product}</p><span>Explore the collection</span></div>)}</div>
            </div>
          ) : (
            <div className={styles.studio}>
              <div className={styles.studioNav}><strong>{project.name.toLowerCase()}.</strong><span>Explore</span><span>Get started</span></div>
              <p className={styles.mockEyebrow}>{project.id === "launchpad" ? "BUILD. REVIEW. SHIP." : "A LITTLE ROOM TO CREATE"}</p>
              <h4>{project.id === "canvas" ? <>Ideas deserve<br />a little space.</> : project.id === "launchpad" ? <>Your next release,<br />a little closer.</> : <>Your next idea<br />starts here.</>}</h4>
              <p>{project.id === "launchpad" ? "A focused workspace for what comes next." : "A thoughtful space for your next creative session."}</p><span className={styles.mockButton}>Explore {project.name} <Arrow direction="up-right" /></span>
              {project.id === "launchpad" ? <div className={styles.codePreview}><span>$ launchpad init</span><p>✓ Workspace ready</p><p>✓ Components connected</p><p><Arrow /> Build something useful.</p></div> : <div className={styles.calendar}><div><strong>{project.id === "canvas" ? "The next chapter" : "Choose a day"}</strong><span>November</span></div><div className={styles.dates}>{[9, 10, 11, 12, 13].map((day) => <span key={day} data-selected={day === 11}>{day}</span>)}</div><div className={styles.timeSlots}><span>09:00</span><span>11:30</span><span>14:00</span></div></div>}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
