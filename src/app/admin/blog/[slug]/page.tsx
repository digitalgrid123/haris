import { BackLink } from "@/components/ui/BackLink";
import { notFound, redirect } from "next/navigation";
import { BlogEditor } from "@/components/admin/BlogEditor";
import { emptyPost } from "@/config/blog";
import { getAdminSession } from "@/server/auth/admin";
import { blogCollection } from "@/server/services/blog";
import styles from "../../admin.module.css";

export default async function EditPostPage({ params }: { params: Promise<{ slug: string }> }) {
  if (!(await getAdminSession())) redirect("/admin/login");
  const { slug } = await params;
  const post = await (await blogCollection()).findOne({ _id: slug });
  if (!post) notFound();
  return <><div className={styles.titleRow}><div><BackLink href="/admin/blog">All posts</BackLink><h1>Edit post<span>.</span></h1></div></div><BlogEditor key={slug} slug={slug} initial={{ ...emptyPost, ...(post.draft || post.content) }} revision={post.revision} published={post.published} hasDraft={Boolean(post.draft)} /></>;
}
