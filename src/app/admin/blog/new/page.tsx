import { BackLink } from "@/components/ui/BackLink";
import { redirect } from "next/navigation";
import { BlogEditor } from "@/components/admin/BlogEditor";
import { emptyPost } from "@/config/blog";
import { getAdminSession } from "@/server/auth/admin";
import styles from "../../admin.module.css";

export default async function NewPostPage() {
  if (!(await getAdminSession())) redirect("/admin/login");
  return <><div className={styles.titleRow}><div><BackLink href="/admin/blog">All posts</BackLink><h1>New post<span>.</span></h1></div></div><BlogEditor initial={emptyPost} revision={0} published={false} hasDraft={false} /></>;
}
