import { notFound, redirect } from "next/navigation";
import { isPageKey } from "@/config/page-cms";
import { getAdminSession } from "@/server/auth/admin";
import { readPageDocument } from "@/server/services/page-content";
import { PageContentEditor } from "@/components/admin/PageContentEditor";
import styles from "../../admin.module.css";

export default async function ContentPage({ params }: { params: Promise<{ key: string }> }) {
  if (!(await getAdminSession())) redirect("/admin/login");
  const { key } = await params;
  if (!isPageKey(key)) notFound();
  const document = await readPageDocument(key, true);
  return <><div className={styles.titleRow}><div><p className={styles.eyebrow}>Page content</p><h1>{key.charAt(0).toUpperCase() + key.slice(1)}<span>.</span></h1><p className={styles.muted}>Edit content and SEO. Save privately or publish to update the public site.</p></div></div><PageContentEditor key={key} pageKey={key} initial={document.content} initialRevision={document.revision} initialHasDraft={document.hasDraft} /></>;
}
