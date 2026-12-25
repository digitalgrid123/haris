import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { projectPath } from "@/config/project-pages";
import { getPageContent } from "@/server/services/page-content";
import { getPublishedProjects } from "@/server/services/projects";
import { getHomeContent } from "@/server/services/home-content";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!site.isConfigured) return [];
  const content = await getHomeContent();
  const [about, resume, photos, work, projects] = await Promise.all([getPageContent("about"), getPageContent("resume"), getPageContent("photos"), getPageContent("work"), getPublishedProjects()]);
  return [...(content.seoIndex ? [{ url: content.seoCanonical || site.url }] : []), ...([{ key: "about", seo: about.seo }, { key: "resume", seo: resume.seo }, { key: "photos", seo: photos.seo }, { key: "work", seo: work.seo }].filter(page => page.seo.index).map(page => ({ url: `${site.url}/${page.key}` }))), ...projects.filter(project => project.seo.index).map(project => ({ url: `${site.url}${projectPath(project)}` }))];
}
