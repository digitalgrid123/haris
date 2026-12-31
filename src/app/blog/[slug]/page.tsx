import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PostView } from "@/components/blog/PostView";
import { parseMarkdown, youtubeId } from "@/components/blog/Markdown";
import { blogPath } from "@/config/blog";
import { site } from "@/config/site";
import { JsonLd, breadcrumbNode, personId, personNode, webPageNode } from "@/server/seo/structured-data";
import { getBlogPost, getBlogPosts, relatedPosts } from "@/server/services/blog";
import { getHomeContent } from "@/server/services/home-content";
import { pageMetadata } from "@/server/services/page-seo";

export const revalidate = 300;
export const dynamicParams = true;
export async function generateStaticParams() { return (await getBlogPosts()).map(({ slug }) => ({ slug })); }
type Props = { params: Promise<{ slug: string }> };
async function findPost(params: Props["params"]) { const post = await getBlogPost((await params).slug); if (!post) notFound(); return post; }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await findPost(params);
  const path = blogPath(post.slug);
  const base = pageMetadata({ title: post.seoTitle || post.title, description: post.description, keywords: post.tags, socialTitle: post.title, socialDescription: "", image: "", imageAlt: "", index: post.index, follow: true }, path);
  return {
    ...base,
    alternates: { canonical: path, types: { "application/rss+xml": "/blog/rss.xml" } },
    openGraph: { ...base.openGraph, type: "article", publishedTime: post.publishedAt, modifiedTime: post.modifiedAt, authors: [`${site.url}/about`], tags: post.tags },
  };
}

export default async function Page({ params }: Props) {
  const post = await findPost(params);
  const [posts, home] = await Promise.all([getBlogPosts(), getHomeContent()]);
  const path = blogPath(post.slug);
  const url = `${site.url}${path}`;
  const videos = parseMarkdown(post.body).tokens.flatMap((token) => (token.type === "paragraph" ? token.tokens || [] : [])).flatMap((token) => (token.type === "image" && youtubeId(token.href) ? [{ id: youtubeId(token.href), name: token.text || post.title }] : []));
  const article = {
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    headline: post.title,
    description: post.description,
    ...(post.answer ? { abstract: post.answer } : {}),
    url,
    mainEntityOfPage: { "@id": `${url}#webpage` },
    image: post.cover && !post.cover.endsWith(".svg") ? [new URL(post.cover, site.url).href] : [`${url}/opengraph-image/card`],
    datePublished: post.publishedAt,
    dateModified: post.modifiedAt,
    author: { "@id": personId() },
    publisher: { "@id": personId() },
    keywords: post.tags.join(", "),
    wordCount: post.words,
    timeRequired: `PT${post.minutes}M`,
    inLanguage: "en",
    isAccessibleForFree: true,
    ...(videos.length ? { video: videos.map((video) => ({ "@type": "VideoObject", name: video.name, description: post.description, thumbnailUrl: `https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`, embedUrl: `https://www.youtube-nocookie.com/embed/${video.id}`, uploadDate: post.publishedAt })) } : {}),
  };
  const faq = post.faqs.length ? [{ "@type": "FAQPage", "@id": `${url}#questions`, mainEntity: post.faqs.map((item) => ({ "@type": "Question", name: item.question, acceptedAnswer: { "@type": "Answer", text: item.answer.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[*`]/g, "") } })) }] : [];
  return (
    <>
      <JsonLd nodes={[personNode(home), article, webPageNode("WebPage", path, post.seoTitle || post.title, post.description, { mainEntity: { "@id": `${url}#article` } }), breadcrumbNode([{ name: "Blog", path: "/blog" }, { name: post.title, path }]), ...faq]} />
      <PostView post={post} related={relatedPosts(post, posts)} />
    </>
  );
}
