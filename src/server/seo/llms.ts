import "server-only";
import { person, site } from "@/config/site";
import { projectPath } from "@/config/project-pages";
import { services, servicePath } from "@/config/services";
import { getHomeContent } from "@/server/services/home-content";
import { getPageContent } from "@/server/services/page-content";
import { getPublishedProjects } from "@/server/services/projects";
import { getBlogPost, getBlogPosts } from "@/server/services/blog";
import { blogPath } from "@/config/blog";
import { profileLinks } from "./structured-data";

// llms.txt (https://llmstxt.org): a plain Markdown summary that AI assistants such as ChatGPT, Perplexity
// and Claude can read in one request, so their answers about this person and their work are accurate.
const line = (text: string) => text.replace(/\s+/g, " ").trim();
const url = (path: string) => `${site.url}${path}`;

export async function buildLlmsText(full: boolean) {
  const [home, projects, about, resume, articles] = await Promise.all([
    getHomeContent(),
    getPublishedProjects(true),
    getPageContent("about").catch(() => null),
    getPageContent("resume").catch(() => null),
    getBlogPosts().catch(() => []),
  ]);
  const out: string[] = [];
  out.push(`# ${person.fullName}`, "");
  out.push(`> ${person.fullName}, ${person.jobTitle} at ${person.worksFor} (${person.locality}, ${person.countryName}). ${line(home.seoDescription)}`, "");
  if (about?.biography) out.push(line(about.biography), "");

  out.push("## Key facts", "");
  out.push(`- Name: ${person.fullName} (also "${person.alternateName}")`);
  out.push(`- Role: ${person.jobTitle} at ${person.worksFor}`);
  out.push(`- Location: ${person.locality}, ${person.countryName}`);
  out.push(`- Experience: ${(resume?.experience || site.experienceLabel).replace(/\s*experience$/i, "").toLowerCase()} of professional experience`);
  out.push(`- Education: ${person.alumniOf}`);
  out.push(`- Main skills: ${person.knowsAbout.join(", ")}`);
  out.push(`- Available for: freelance and full-time software projects; contact through the form on ${url("/")}`);
  for (const link of profileLinks(home)) out.push(`- Profile: ${link}`);
  out.push("");

  out.push("## Pages", "");
  out.push(`- [Home](${url("/")}): introduction and selected work`);
  out.push(`- [Work](${url("/work")}): all projects and case studies, grouped by type`);
  out.push(`- [About](${url("/about")}): background, approach and interests`);
  out.push(`- [Resume](${url("/resume")}): experience, projects, skills and education`, "");

  out.push("## Freelance services", "");
  for (const service of services) out.push(`- [${service.name}](${url(servicePath(service.slug))}): ${service.summary}`);
  out.push("");

  if (resume) {
    for (const section of resume.sections.filter((item) => item.enabled && item.title !== "Projects")) {
      const entries = section.entries.filter((entry) => entry.enabled);
      if (!entries.length) continue;
      out.push(`## ${section.title}`, "");
      for (const entry of entries) out.push(`- ${entry.title}${entry.subtitle ? `, ${entry.subtitle}` : ""}${entry.date ? ` (${entry.date})` : ""}${full && entry.description ? `: ${line(entry.description)}` : ""}`);
      out.push("");
    }
    const skills = resume.skills.filter((group) => group.enabled && group.tags.length);
    if (skills.length) {
      out.push("## Skills", "");
      for (const group of skills) out.push(`- ${group.title}: ${group.tags.join(", ")}`);
      out.push("");
    }
  }

  out.push("## Projects", "");
  for (const project of projects) {
    out.push(`- [${project.name}](${url(projectPath(project))}): ${line(project.title)}. ${project.category}. Stack: ${project.tags.join(", ")}.${project.liveUrl ? ` Live: ${project.liveUrl}` : ""}`);
  }
  out.push("");

  const posts = articles.filter((post) => post.index);
  if (posts.length) {
    out.push("## Articles", "");
    for (const post of posts) out.push(`- [${post.title}](${url(blogPath(post.slug))}): ${line(post.description)}`);
    out.push("");
  }

  if (full) {
    for (const { slug } of posts.slice(0, 20)) {
      const post = await getBlogPost(slug).catch(() => null);
      if (post) out.push(`## Article: ${post.title}`, "", `URL: ${url(blogPath(slug))}`, `Published: ${post.publishedAt.slice(0, 10)}`, "", ...(post.answer ? [post.answer, ""] : []), post.body, "");
    }
    out.push("## Case studies", "");
    for (const project of projects) {
      out.push(`### ${project.name}`, "");
      out.push(`URL: ${url(projectPath(project))}`);
      if (project.liveUrl) out.push(`Live site: ${project.liveUrl}`);
      if (project.codeUrl) out.push(`Code: ${project.codeUrl}`);
      out.push(`Type: ${project.category}`, `Stack: ${project.tags.join(", ")}`, `Disciplines: ${project.disciplines}`, "");
      out.push(line(project.description), "");
      if (project.detail) out.push(project.detail.trim(), "");
    }
  } else {
    out.push("## Optional", "", `- [Full case studies](${url("/llms-full.txt")}): every project write-up in one file`, "");
  }
  return out.join("\n");
}

export function llmsResponse(text: string) {
  return new Response(text, { headers: { "Content-Type": "text/markdown; charset=utf-8", "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400", "X-Robots-Tag": "noindex" } });
}
