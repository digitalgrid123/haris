import type { Metadata } from "next";
import { BlogShell } from "@/components/blog/BlogShell";
import { PostCard } from "@/components/blog/PostView";
import { EmptyState } from "@/components/ui/EmptyState";
import styles from "@/components/blog/blog.module.css";
import { blogPath } from "@/config/blog";
import { person, site } from "@/config/site";
import { JsonLd, breadcrumbNode, personId, personNode, webPageNode, websiteNode } from "@/server/seo/structured-data";
import { getBlogPosts } from "@/server/services/blog";
import { getHomeContent } from "@/server/services/home-content";
import { pageMetadata } from "@/server/services/page-seo";

export const revalidate = 300;
const title = `Blog on Web Development and AI | ${person.fullName}`;
const description = "Muhammad Haris writes about AI, search, Next.js and online shops: things he has built or read lately, in plain words and with links to the sources.";

export async function generateMetadata(): Promise<Metadata> {
  const posts = await getBlogPosts();
  const base = pageMetadata({ title, description, keywords: [], socialTitle: "", socialDescription: "", image: "", imageAlt: "", index: posts.length > 0, follow: true }, "/blog");
  return { ...base, alternates: { canonical: "/blog", types: { "application/rss+xml": "/blog/rss.xml" } } };
}

export default async function BlogPage() {
  const [posts, home] = await Promise.all([getBlogPosts(), getHomeContent()]);
  const url = `${site.url}/blog`;
  const blog = { "@type": "Blog", "@id": `${url}#blog`, url, name: title, description, inLanguage: "en", author: { "@id": personId() }, publisher: { "@id": personId() }, blogPost: posts.slice(0, 20).map((post) => ({ "@type": "BlogPosting", "@id": `${site.url}${blogPath(post.slug)}#article`, headline: post.title, url: `${site.url}${blogPath(post.slug)}`, datePublished: post.publishedAt, dateModified: post.modifiedAt, author: { "@id": personId() } })) };
  return (
    <>
      <JsonLd nodes={[personNode(home), websiteNode(), blog, webPageNode("CollectionPage", "/blog", title, description, { mainEntity: { "@id": `${url}#blog` } }), breadcrumbNode([{ name: "Blog", path: "/blog" }])]} />
      <BlogShell>
        <main id="blog-main" className={styles.index}>
          <header className={styles.intro}><h1>Notes on AI and the web</h1><p>Things I’ve built, read or argued with lately. Mostly AI, search and online shops, with links so you can check my working.</p></header>
          {posts.length ? <section className={styles.list} aria-label="Articles">{posts.map((post, index) => <PostCard key={post.slug} post={post} lead={index === 0} />)}</section> : <EmptyState icon="article" note="Being written now" badge="Nothing published yet" title="The first article is on its way" primary={{ href: "/work", label: "See my work" }} secondary={{ href: "/#contact", label: "Suggest a topic" }}>
            New posts will appear here as soon as they are published. Until then, have a look at the projects behind them.
          </EmptyState>}
        </main>
      </BlogShell>
    </>
  );
}
