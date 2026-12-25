import { renderProjectCard } from "@/server/og/card";
import { getPublishedProjects } from "@/server/services/projects";

export const size = { width: 1200, height: 630 };
export const contentType = "image/jpeg";
export const revalidate = 3600;

type Params = { slug: string };
const find = async (slug: string) => (await getPublishedProjects(true)).find((project) => project.slug === slug);

export async function generateImageMetadata({ params }: { params: Params | Promise<Params> }) {
  const project = await find((await params).slug);
  return [{ id: "card", size, contentType, alt: project ? `${project.name}: ${project.title}. A case study by Muhammad Haris.` : "A case study by Muhammad Haris" }];
}

export default async function Image({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const project = await find(slug);
  // Unknown slugs get a cheap 404 instead of a rendered card, so bots cannot burn CPU on made-up URLs.
  if (!project) return new Response("Not found", { status: 404, headers: { "Cache-Control": "public, max-age=300" } });
  return renderProjectCard({
    path: `/work/${project.slug}`,
    name: project.name,
    category: project.category,
    title: project.title,
    screenshot: project.seo.image || project.images[0]?.src,
    logo: project.logo,
  });
}
