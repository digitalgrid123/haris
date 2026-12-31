import { BackLink } from "@/components/ui/BackLink";
import { notFound, redirect } from "next/navigation";
import { PostView } from "@/components/blog/PostView";
import { emptyPost } from "@/config/blog";
import { getAdminSession } from "@/server/auth/admin";
import { blogCollection, toPost } from "@/server/services/blog";
import styles from "../../../admin.module.css";

export const metadata = { title: "Private post preview", robots: { index: false, follow: false } };
export default async function PreviewPage({ params }: { params: Promise<{ slug: string }> }) {
  if (!(await getAdminSession())) redirect("/admin/login");
  const { slug } = await params;
  const post = await (await blogCollection()).findOne({ _id: slug });
  if (!post) notFound();
  return <><div className={styles.previewBanner}><span>Private preview of the last save</span><BackLink tone="dark" href={`/admin/blog/${slug}`}>Back to editor</BackLink></div><PostView post={toPost(post, { ...emptyPost, ...(post.draft || post.content) })} /></>;
}
