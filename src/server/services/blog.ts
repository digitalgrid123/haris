import "server-only";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { validateBlogPost, validSlug, readingMinutes, wordCount, type BlogContent } from "@/config/blog";
import { getDatabase, isDatabaseConfigured } from "@/server/db/mongodb";
import { reportServerEvent } from "@/server/monitoring";

export const blogTag = "blog-posts";

/** `content` is what readers see (absent until first published); `draft` holds unpublished edits. */
export type BlogDocument = {
  _id: string;
  content?: BlogContent;
  draft?: BlogContent;
  published: boolean;
  revision: number;
  createdAt: Date;
  updatedAt: Date;
  updatedBy: string;
  publishedAt?: Date;
  modifiedAt?: Date;
};
export type BlogPost = BlogContent & { slug: string; publishedAt: string; modifiedAt: string; minutes: number; words: number };
export type BlogSummary = Omit<BlogPost, "body">;

export async function blogCollection() {
  return (await getDatabase()).collection<BlogDocument>("blog_posts");
}

export function toPost(document: BlogDocument, content: BlogContent): BlogPost {
  const publishedAt = (document.publishedAt || document.updatedAt).toISOString();
  return { ...content, slug: document._id, publishedAt, modifiedAt: (document.modifiedAt || document.publishedAt || document.updatedAt).toISOString(), minutes: readingMinutes(content.body), words: wordCount(content.body) };
}

function readable(document: BlogDocument): BlogPost | null {
  const parsed = validateBlogPost(document.content);
  if (parsed.ok) return toPost(document, parsed.value);
  // One damaged post must not take the whole blog down.
  reportServerEvent("blog_post_invalid", document._id);
  return null;
}

const readList = unstable_cache(async (): Promise<BlogSummary[]> => {
  const documents = await (await blogCollection()).find({ published: true }).sort({ publishedAt: -1, _id: 1 }).toArray();
  return documents.flatMap((document) => {
    const post = readable(document);
    if (!post) return [];
    const { body: _body, ...summary } = post;
    void _body;
    return [summary];
  });
}, ["blog-list-v1"], { revalidate: 300, tags: [blogTag] });

const readPost = (slug: string) => unstable_cache(async (): Promise<BlogPost | null> => {
  const document = await (await blogCollection()).findOne({ _id: slug, published: true });
  return document ? readable(document) : null;
}, ["blog-post-v1", slug], { revalidate: 300, tags: [blogTag] })();

async function guarded<T>(read: () => Promise<T>, empty: T): Promise<T> {
  if (!isDatabaseConfigured()) return empty;
  try { return await read(); }
  catch (error) {
    reportServerEvent("content_read_failed", "blog", error);
    // During a build an empty blog is fine; at runtime, throwing lets Next.js keep serving the last good page.
    if (process.env.NEXT_PHASE === "phase-production-build") return empty;
    throw error;
  }
}

export const getBlogPosts = cache(() => guarded(readList, []));
export const getBlogPost = cache((slug: string) => (validSlug(slug) ? guarded(() => readPost(slug), null) : Promise.resolve(null)));

/** Posts sharing the most tags first, then the newest. */
export function relatedPosts(post: Pick<BlogPost, "slug" | "tags">, posts: BlogSummary[], count = 2) {
  const tags = new Set(post.tags.map((tag) => tag.toLowerCase()));
  const score = (item: BlogSummary) => item.tags.filter((tag) => tags.has(tag.toLowerCase())).length;
  return posts.filter((item) => item.slug !== post.slug).sort((a, b) => score(b) - score(a)).slice(0, count);
}
