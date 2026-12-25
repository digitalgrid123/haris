import { WorkView } from "@/components/pages/WorkView";
import { getPageContent } from "@/server/services/page-content";
import { getPublishedProjects } from "@/server/services/projects";
import { pageMetadata } from "@/server/services/page-seo";
import { projectPath } from "@/config/project-pages";
import { site } from "@/config/site";
import { JsonLd, breadcrumbNode, webPageNode } from "@/server/seo/structured-data";

export const revalidate = 300;
export async function generateMetadata() { return pageMetadata((await getPageContent("work")).seo, "/work"); }
export default async function Page() {
  const [content, projects] = await Promise.all([getPageContent("work"), getPublishedProjects(true)]);
  const list = { "@type": "ItemList", itemListElement: projects.map((project, index) => ({ "@type": "ListItem", position: index + 1, name: project.name, url: `${site.url}${projectPath(project)}` })) };
  return (
    <>
      <JsonLd nodes={[webPageNode("CollectionPage", "/work", content.seo.title, content.seo.description, { mainEntity: list }), breadcrumbNode([{ name: "Work", path: "/work" }])]} />
      <WorkView content={content} />
    </>
  );
}
