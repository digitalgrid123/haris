import type { WorkProject } from "@/config/work";
import styles from "./DetailDashboard.module.css";

export function DetailDashboard({ project }: { project: WorkProject }) {
  const clinic = project.id === "careboard";
  const navigation = clinic ? ["Dashboard", "Appointments", "Patients", "Doctors", "Documents", "Reports", "Settings"] : ["Dashboard", "Projects", "My tasks", "Team", "Activity", "Integrations", "Settings"];
  return (
    <div className={styles.frame} role="img" aria-label={`${project.name} dashboard concept with activity charts, project summaries, and status tables. All data is illustrative.`}>
      <div className={styles.dashboard} aria-hidden="true">
        <aside className={styles.sidebar}>
          <div className={styles.brand}>{project.name.toLowerCase()}<span>.</span><small>‹</small></div>
          <div className={styles.navigation}>{navigation.map((item, index) => <div key={item} data-active={index === 0}><span>{["▦", "◷", "▤", "◎", "⚒", "♧", "⚙"][index]}</span>{item}</div>)}</div>
          <div className={styles.upgrade}><span>Your workspace</span><strong>Room for your next idea</strong><div>Explore plans</div></div>
        </aside>
        <div className={styles.main}>
          <div className={styles.topbar}><strong>Dashboard</strong><div><span>This week⌄</span><b>HA</b><span>Haris</span></div></div>
          <div className={styles.body}>
            <div className={styles.metrics}>
              <div className={styles.metric}><strong>{clinic ? "128" : "43"}</strong><span>{clinic ? "Appointments" : "Active tasks"}</span></div>
              <div className={styles.metric}><strong className={styles.pink}>06</strong><span>{clinic ? "Waiting" : "In review"}</span></div>
              <div className={styles.action}><strong>{clinic ? "Your schedule" : "Integrations"}</strong><p>{clinic ? "Keep appointments and your care team in sync." : "Bring your team's tools together in one workspace."}</p><div>{clinic ? "View calendar" : "Connect your tools"}</div></div>
              <div className={styles.action}><strong>{clinic ? "Book an appointment" : "Start something new"}</strong><p>{clinic ? "Find a time for the next patient appointment." : "A little space for your next big project."}</p><div>{clinic ? "New appointment" : "Create a project"}</div></div>
            </div>
            <div className={styles.charts}>
              <div className={styles.chart}><div className={styles.chartHeading}><strong>{clinic ? "Appointment activity" : "Workspace activity"}</strong><span>● Activity</span></div><div className={styles.plot}><div className={styles.axis}>{[100, 75, 50, 25, 0].map((n) => <span key={n}>{n}</span>)}</div><div className={styles.bars}>{Array.from({ length: 90 }, (_, index) => <i key={index} style={{ height: `${12 + ((index * 37 + index % 7 * 13) % 75)}%` }} />)}</div></div><div className={styles.days}>{["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => <span key={day}>{day}</span>)}</div></div>
              <div className={styles.progress}><strong>{clinic ? "Appointments by team" : "Progress by team"}</strong>{["Design", "Development", "Operations"].map((team, index) => <div key={team}><span>{clinic ? ["Primary care", "Specialists", "Support"][index] : team}</span><i style={{ width: `${48 + index * 18}%` }} /><i style={{ width: `${82 - index * 14}%` }} /></div>)}</div>
            </div>
            <div className={styles.tables}>
              {[clinic ? "Upcoming appointments" : "Project overview", clinic ? "Patient overview" : "Team activity"].map((title, table) => <div className={styles.tableCard} key={title}><strong>{title}</strong><table><thead><tr><th>{table ? "Name" : clinic ? "Appointment" : "Project"}</th><th>Status</th><th>{table ? "Progress" : "Tasks"}</th><th>Actions</th></tr></thead><tbody>{Array.from({ length: 6 }, (_, index) => <tr key={index}><td>{table ? ["Alex Morgan", "Jamie Chen", "Sam Taylor"][index % 3] : clinic ? ["Morning consultation", "Follow-up visit", "Initial assessment"][index % 3] : ["Website exploration", "Design system", "Product dashboard"][index % 3]}</td><td><span data-status={index % 3}>{["Completed", "In progress", "Pending"][index % 3]}</span></td><td>{table ? `${90 - index * 5}%` : "45"}</td><td>⋮</td></tr>)}</tbody></table></div>)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
