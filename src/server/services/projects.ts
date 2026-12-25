import "server-only";
import { getPageContent } from "./page-content";
import type { WorkProject } from "@/config/work";
import { projectPages } from "@/config/project-pages";
import type { PageContent } from "@/config/page-cms";

export async function getPublishedProjects(safeFallback = false, includeDisabled = false) {
  let content;
  try { content = await getPageContent("projects"); }
  catch (error) { if (!safeFallback) throw error; return []; }
  return resolveProjects(content, includeDisabled);
}

export function resolveProjects(content: PageContent<"projects">, includeDisabled = false) {
  return content.items.filter(project => includeDisabled || project.enabled !== false).map(saved => ({
    ...saved,
    kind: saved.kind as WorkProject["kind"],
    slug: projectPages.find(item => item.id === saved.id)?.slug || saved.id,
    images: saved.images as { src: string; alt: string; caption: string }[],
  }));
}
