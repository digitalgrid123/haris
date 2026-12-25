import { redirect } from "next/navigation";
import { getAdminSession } from "@/server/auth/admin";
import { readHomeDocument } from "@/server/services/home-content";
import { HomepageEditor } from "@/components/admin/HomepageEditor";
import styles from "../admin.module.css";

export default async function SharedContentPage() {
  if (!(await getAdminSession())) redirect("/admin/login");
  const document = await readHomeDocument(true, "shared");
  return <><div className={styles.titleRow}><div><p className={styles.eyebrow}>Site-wide content</p><h1>Shared sections<span>.</span></h1><p className={styles.muted}>Manage contact and footer content independently from your homepage.</p></div></div><HomepageEditor scope="shared" initial={document.content} revision={document.revision} updatedAt={document.updatedAt} hasDraft={document.hasDraft} /></>;
}
