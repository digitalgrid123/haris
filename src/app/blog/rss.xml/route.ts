import { blogPath } from "@/config/blog";
import { person, site } from "@/config/site";
import { getBlogPosts } from "@/server/services/blog";

export const revalidate = 300;
const escape = (text: string) => text.replace(/[<>&"']/g, (character) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;" })[character]!);

export async function GET() {
  const posts = await getBlogPosts();
  const items = posts.slice(0, 30).map((post) => `<item><title>${escape(post.title)}</title><link>${site.url}${blogPath(post.slug)}</link><guid isPermaLink="true">${site.url}${blogPath(post.slug)}</guid><pubDate>${new Date(post.publishedAt).toUTCString()}</pubDate><description>${escape(post.description)}</description>${post.tags.map((tag) => `<category>${escape(tag)}</category>`).join("")}</item>`).join("");
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${escape(`${person.fullName}: Notes on AI and the web`)}</title><link>${site.url}/blog</link><description>Articles on AI, search, Next.js and e-commerce.</description><language>en</language><atom:link href="${site.url}/blog/rss.xml" rel="self" type="application/rss+xml"/>${items}</channel></rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
