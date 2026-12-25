import { notFound } from "next/navigation";
import { projectPages, projectPath } from "@/config/project-pages";
import { getPublishedProjects } from "@/server/services/projects";
import { getContentDates } from "@/server/services/page-content";
import { getHomeContent } from "@/server/services/home-content";
import { pageMetadata } from "@/server/services/page-seo";
import { ProjectView } from "@/components/pages/ProjectView";
import { site } from "@/config/site";
import { JsonLd, breadcrumbNode, personId, personNode, webPageNode } from "@/server/seo/structured-data";

export const revalidate = 300;
export const dynamicParams = true;
export function generateStaticParams() { return projectPages.map(({ slug }) => ({ slug })); }
type Props = { params: Promise<{ slug: string }> };
async function findProject(params: Props["params"]) { const { slug } = await params; const project = (await getPublishedProjects()).find((item) => item.slug === slug); if (!project) notFound(); return project; }
export async function generateMetadata({ params }: Props) { const project = await findProject(params); return pageMetadata(project.seo, projectPath(project)); }
export default async function Page({ params }: Props) {
  const [project, shared, dates] = await Promise.all([findProject(params), getHomeContent(), getContentDates().catch((): Record<string, string> => ({}))]);
  const path = projectPath(project);
  const url = `${site.url}${path}`;
  const work = {
    "@type": "CreativeWork",
    "@id": `${url}#work`,
    name: project.name,
    headline: project.title,
    description: project.description,
    url,
    genre: project.category,
    keywords: project.tags.join(", "),
    image: project.images.slice(0, 4).map((image) => new URL(image.src, site.url).href),
    inLanguage: "en",
    ...(dates["page:projects"] ? { dateModified: dates["page:projects"] } : {}),
    author: { "@id": personId() },
    creator: { "@id": personId() },
    ...(project.liveUrl ? { about: { "@type": "Thing", name: project.name, url: project.liveUrl } } : {}),
    ...(project.codeUrl ? { isBasedOn: project.codeUrl } : {}),
  };
  return (
    <>
      <JsonLd nodes={[personNode(shared), work, webPageNode("WebPage", path, project.seo.title, project.seo.description, { mainEntity: { "@id": `${url}#work` } }), breadcrumbNode([{ name: "Work", path: "/work" }, { name: project.name, path }])]} />
      <ProjectView project={project} />
    </>
  );
}
