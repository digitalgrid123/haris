import { workProjects, type WorkProject } from "./work";
import { projectSlug } from "./project-slugs";

export const projectPages = workProjects.map((project) => ({ ...project, slug: projectSlug(project.id) }));
export const projectPath = (project: WorkProject) => `/work/${project.slug || projectSlug(project.id)}`;
