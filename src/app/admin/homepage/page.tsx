import { redirect } from "next/navigation";
import { getAdminSession } from "@/server/auth/admin";
import { readHomeDocument } from "@/server/services/home-content";
import { HomepageEditor } from "@/components/admin/HomepageEditor";
import styles from "../admin.module.css";

export default async function HomepageAdminPage() {
  if (!(await getAdminSession())) redirect("/admin/login");
  const document = await readHomeDocument(true);
  return <><div className={styles.titleRow}><div><p className={styles.eyebrow}>Content management</p><h1>Your homepage<span>.</span></h1><p className={styles.muted}>Shape your story. Save a draft, then publish when you’re ready.</p></div><a className={styles.secondaryButton} href="/" target="_blank" rel="noopener noreferrer">View live page ↗</a></div><HomepageEditor initial={document.content} revision={document.revision} updatedAt={document.updatedAt} hasDraft={document.hasDraft} /></>;
}
