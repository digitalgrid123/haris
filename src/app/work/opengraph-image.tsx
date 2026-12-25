import { renderProfileCard } from "@/server/og/card";
import { getPageContent } from "@/server/services/page-content";
import { getPublishedProjects } from "@/server/services/projects";

export const alt = "Selected work by Muhammad Haris: SaaS platforms, websites, Shopify stores and browser extensions";
export const size = { width: 1200, height: 630 };
export const contentType = "image/jpeg";
export const revalidate = 3600;

export default async function Image() {
  const [content, projects] = await Promise.all([getPageContent("work").catch(() => null), getPublishedProjects(true)]);
  const order = String(content?.featuredProjects || "").split(",").filter(Boolean);
  const ranked = [...projects].sort((a, b) => (order.indexOf(a.id) + 1 || 99) - (order.indexOf(b.id) + 1 || 99));
  return renderProfileCard({
    path: "/work",
    eyebrow: "Selected work",
    heading: "Projects & case studies",
    text: "SaaS platforms, websites, Shopify stores and browser extensions, with the stack behind each one.",
    collage: ranked.map((project) => project.images[0]?.src).filter(Boolean).slice(0, 3),
    chips: [],
  });
}
