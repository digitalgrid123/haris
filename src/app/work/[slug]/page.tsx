import { notFound } from "next/navigation";
import { projectPages, projectPath } from "@/config/project-pages";
import { getPublishedProjects } from "@/server/services/projects";
import { pageMetadata } from "@/server/services/page-seo";
import { ProjectView } from "@/components/pages/ProjectView";

export const revalidate = 300;
export const dynamicParams = true;
export function generateStaticParams() { return projectPages.map(({slug})=>({slug})); }
type Props = {params: Promise<{slug:string}>};
async function findProject(params: Props['params']) { const {slug}=await params; const project=(await getPublishedProjects()).find(item=>item.slug===slug); if(!project) notFound(); return project; }
export async function generateMetadata({params}:Props) { const project=await findProject(params); return pageMetadata(project.seo,projectPath(project)); }
export default async function Page({params}:Props) { return <ProjectView project={await findProject(params)}/>; }
