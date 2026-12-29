import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { projectPath } from "@/config/project-pages";
import { services, servicePath } from "@/config/services";
import { getContentDates, getPageContent } from "@/server/services/page-content";
import { getPublishedProjects } from "@/server/services/projects";
import { getHomeContent } from "@/server/services/home-content";

export const dynamic = "force-dynamic";

const pageKeys = ["work", "about", "resume", "photos"] as const;
const absolute = (src: string) => new URL(src, site.url).href;
const latest = (...values: (string | undefined)[]) => values.filter((value): value is string => Boolean(value) && !value!.startsWith("1970")).sort().at(-1);

// Every source is read independently: if the database is briefly unavailable the sitemap still lists
// the main pages instead of failing, because a broken sitemap makes search engines stop crawling it.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!site.isConfigured) return [];
  const [dates, home, projects, ...pages] = await Promise.all([
    getContentDates().catch((): Record<string, string> => ({})),
    getHomeContent().catch(() => null),
    getPublishedProjects(true),
    ...pageKeys.map((key) => getPageContent(key).catch(() => null)),
  ]);
  const entries: MetadataRoute.Sitemap = [];
  if (!home || home.seoIndex) entries.push({ url: home?.seoCanonical || `${site.url}/`, lastModified: latest(dates.homepage, dates["page:projects"]), images: home?.seoImage ? [absolute(home.seoImage)] : undefined });
  pageKeys.forEach((key, index) => { if (pages[index]?.seo.index ?? true) entries.push({ url: `${site.url}/${key}`, lastModified: latest(dates[`page:${key}`], key === "work" ? dates["page:projects"] : undefined) }); });
  for (const service of services) entries.push({ url: `${site.url}${servicePath(service.slug)}` });
  for (const project of projects) {
    if (!project.seo.index) continue;
    entries.push({ url: `${site.url}${projectPath(project)}`, lastModified: latest(dates["page:projects"]), images: project.images.map((image) => absolute(image.src)).slice(0, 6) });
  }
  return entries;
}
