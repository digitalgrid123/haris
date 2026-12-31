import type { Metadata } from "next";
import { BlogShell } from "@/components/blog/BlogShell";
import styles from "@/components/blog/blog.module.css";
import { PostCard } from "@/components/blog/PostView";
import { EmptyState } from "@/components/ui/EmptyState";
import { getBlogPosts } from "@/server/services/blog";

export const metadata: Metadata = { title: "Article not found", robots: { index: false, follow: true } };

export default async function BlogNotFound() {
  const posts = (await getBlogPosts().catch(() => [])).slice(0, 2);
  return (
    <BlogShell>
      <main id="blog-main" className={styles.index}>
        <EmptyState heading="h1" icon="lost" note="Error 404" badge="Article not found" title="This article isn’t here" primary={posts.length ? { href: "/blog", label: "Browse all articles" } : { href: "/", label: "Go to homepage" }} secondary={{ href: "/work", label: "See my work" }}>
          The link may be mistyped, or the article may have been taken down.
        </EmptyState>
        {posts.length > 0 && <section className={styles.latest} aria-labelledby="latest"><h2 id="latest">Latest articles</h2><div className={styles.list}>{posts.map((post) => <PostCard key={post.slug} post={post} />)}</div></section>}
      </main>
    </BlogShell>
  );
}
