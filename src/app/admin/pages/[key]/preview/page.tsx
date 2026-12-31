import { BackLink } from "@/components/ui/BackLink";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { isPageKey } from "@/config/page-cms";
import { getAdminSession } from "@/server/auth/admin";
import { readPageDocument } from "@/server/services/page-content";
import { AboutView } from "@/components/pages/AboutView";
import { ResumeView } from "@/components/pages/ResumeView";
import { PhotosView } from "@/components/pages/PhotosView";
import { WorkView } from "@/components/pages/WorkView";
import { ProjectView } from "@/components/pages/ProjectView";
import { resolveProjects } from "@/server/services/projects";
import styles from "../../../admin.module.css";

export const metadata = { title: "Private content preview", robots: { index: false, follow: false } };
export default async function Page({ params, searchParams }: { params: Promise<{ key: string }>; searchParams: Promise<{ id?: string }> }) {
  if (!(await getAdminSession())) redirect("/admin/login");
  const { key } = await params;
  if (!isPageKey(key)) notFound();
  let preview;
  if (key === "about") preview = <AboutView content={(await readPageDocument("about", true)).content} />;
  if (key === "resume") preview = <ResumeView content={(await readPageDocument("resume", true)).content} />;
  if (key === "photos") preview = <PhotosView content={(await readPageDocument("photos", true)).content} />;
  if (key === "work") preview = <WorkView content={(await readPageDocument("work", true)).content} />;
  let projects;
  if (key === "projects") {
    const saved = (await readPageDocument("projects", true)).content;
    projects = resolveProjects(saved, true);
    const query = await searchParams;
    preview = projects.length ? <ProjectView project={projects.find(project => project.id === query.id) || projects[0]} /> : <section className={styles.empty}><h1>No projects yet</h1><p>Add a project in the editor, then save a draft to preview it here.</p></section>;
  }
  return <><div className={styles.previewBanner}><span>Private saved content preview</span>{projects && <nav>{projects.map(project => <Link key={project.id} href={`?id=${project.id}`}>{project.name}</Link>)}</nav>}<BackLink tone="dark" href={`/admin/pages/${key}`}>Back to editor</BackLink></div>{preview}</>;
}
