import { redirect } from "next/navigation";
import { getAdminSession } from "@/server/auth/admin";
import { getDatabase } from "@/server/db/mongodb";
import styles from "../admin.module.css";
import monitoring from "./monitoring.module.css";

export default async function MonitoringPage() {
  if (!(await getAdminSession())) redirect("/admin/login");
  let healthy = false;
  let documents = 0;
  let images = 0;
  try { const db = await getDatabase(); await db.command({ ping: 1 }); [documents, images] = await Promise.all([db.collection("site_content").countDocuments(), db.collection("media_assets").countDocuments()]); healthy = true; } catch {}
  return <><div className={styles.titleRow}><div><p className={styles.eyebrow}>System status</p><h1>Monitoring<span>.</span></h1><p className={styles.muted}>Current server checks. Refresh this page to run them again.</p></div></div><div className={monitoring.content}><div className={styles.stats}><div><span>Database</span><strong>{healthy ? "Connected" : "Unavailable"}</strong></div><div><span>Content documents</span><strong>{documents}</strong></div><div><span>Stored images</span><strong>{images}</strong></div></div><section className={`${styles.editorSection} ${monitoring.details}`}><div><h2>Email notifications</h2><p className={styles.muted}>{process.env.RESEND_API_KEY && process.env.CONTACT_NOTIFICATION_EMAIL ? "Configured — delivery can be checked in the email provider dashboard." : "Not configured."}</p></div><div><h2>Rendering</h2><p className={styles.muted}>Admin and previews: private SSR. Homepage: SSR. Public content pages: 5-minute ISR with publish-time invalidation. Project slugs: generated from the existing catalog. Server errors are recorded as sanitized structured logs.</p></div></section></div></>;
}
