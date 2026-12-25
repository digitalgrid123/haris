import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/server/auth/admin";
import { readContentPreview } from "@/server/services/home-content";
import { PortfolioHome } from "@/components/home/PortfolioHome";
import styles from "../../admin.module.css";

export const metadata = { title: "Private draft preview", robots: { index: false, follow: false } };

export default async function HomepagePreview() {
  if (!(await getAdminSession())) redirect("/admin/login");
  const document = await readContentPreview();
  return <><div className={styles.previewBanner}><span>{document.hasDraft ? "Private draft preview" : "Published page preview"}</span><Link href="/admin/homepage">Back to editor</Link></div><PortfolioHome content={document.content} /></>;
}
