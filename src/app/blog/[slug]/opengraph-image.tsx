import { renderArticleCard } from "@/server/og/card";
import { getBlogPost } from "@/server/services/blog";

export const size = { width: 1200, height: 630 };
export const contentType = "image/jpeg";
export const revalidate = 3600;

type Params = { slug: string };
const find = (slug: string) => getBlogPost(slug).catch(() => null);

export async function generateImageMetadata({ params }: { params: Params | Promise<Params> }) {
  const post = await find((await params).slug);
  return [{ id: "card", size, contentType, alt: post ? `${post.title}, by Muhammad Haris` : "An article by Muhammad Haris" }];
}

export default async function Image({ params }: { params: Promise<Params> }) {
  const post = await find((await params).slug);
  if (!post) return new Response("Not found", { status: 404, headers: { "Cache-Control": "public, max-age=300" } });
  return renderArticleCard({ title: post.title, eyebrow: post.tags[0] || "Blog", cover: post.cover });
}
