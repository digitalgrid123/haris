import { after, type NextRequest } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { isPageKey, pageDefaults, validatePageContent, type PageContent } from "@/config/page-cms";
import { referencesProject } from "@/config/project-references";
import { getAdminSession } from "@/server/auth/admin";
import { adminResponse, readAdminBody, sameOrigin } from "@/server/auth/request";
import { getDatabase } from "@/server/db/mongodb";
import { readPageDocument, type PageDocument } from "@/server/services/page-content";
import { reportServerEvent } from "@/server/monitoring";
import { submitToIndexNow } from "@/server/seo/indexnow";
import { projectPath } from "@/config/project-pages";

export const runtime = "nodejs";
export async function PUT(request: NextRequest, { params }: { params: Promise<{ key: string }> }) {
  if (!sameOrigin(request)) return adminResponse("Invalid request origin.", 403);
  const { key } = await params;
  if (!isPageKey(key)) return adminResponse("Page not found.", 404);
  try {
    const session = await getAdminSession();
    if (!session) return adminResponse("Please sign in again.", 401);
    const input = await readAdminBody(request, 262144);
    if (!input || !Number.isSafeInteger(input.revision) || (input.revision as number) < 0 || !["draft", "publish"].includes(String(input.action))) return adminResponse("Reload the editor and try again.", 400);
    const projectIds = key === "work" || key === "resume" ? (await readPageDocument("projects")).content.items.map(item => item.id) : undefined;
    const result = validatePageContent(key, input.content, projectIds);
    if (!result.ok) return Response.json({ message: "Check the highlighted fields.", errors: result.errors }, { status: 400, headers: { "Cache-Control": "no-store" } });
    const collection = (await getDatabase()).collection<PageDocument>("site_content");
    const now = new Date();
    const revision = input.revision as number;
    const publish = input.action === "publish";
    if (key === "projects" && publish) {
      const previous = await readPageDocument("projects");
      const nextIds = new Set((result.value as PageContent<"projects">).items.map(project => project.id));
      const removed = new Set(previous.content.items.filter(project => !nextIds.has(project.id)).map(project => project.id));
      if (removed.size) {
        const references = await collection.find({ _id: { $in: ["homepage", "page:work", "page:resume"] } }).toArray();
        if (references.some(document => referencesProject(document.content, removed) || referencesProject(document.draft?.content, removed))) {
          return adminResponse("Remove this project from homepage, Work, and resume selections (including saved drafts) before publishing its deletion.", 400);
        }
      }
    }
    if (!revision) {
      try { await collection.insertOne({ _id: `page:${key}`, content: publish ? result.value : pageDefaults[key], revision: 1, updatedAt: now, updatedBy: session.username, ...(!publish ? { draft: { content: result.value, updatedAt: now } } : {}) }); }
      catch (error) { if (error && typeof error === "object" && "code" in error && error.code === 11000) return adminResponse("Updated in another tab. Reload before saving.", 409); throw error; }
    } else {
      const update = await collection.updateOne({ _id: `page:${key}`, revision }, { $set: { updatedAt: now, updatedBy: session.username, ...(publish ? { content: result.value } : { draft: { content: result.value, updatedAt: now } }) }, ...(publish ? { $unset: { draft: "" as const } } : {}), $inc: { revision: 1 } });
      if (!update.matchedCount) return adminResponse("Updated in another tab. Reload before saving.", 409);
    }
    if (publish) {
      revalidateTag(`published-page:${key}`, { expire: 0 });
      if (key === "projects") {
        for (const tag of ["published-home", "published-page:work", "published-page:resume"]) revalidateTag(tag, { expire: 0 });
      }
      revalidatePath("/", "layout");
      revalidatePath("/sitemap.xml");
      const changed = key === "projects" ? ["/", "/work", ...(result.value as PageContent<"projects">).items.filter((item) => item.enabled !== false && item.seo.index).map((item) => projectPath(item))] : [key === "photos" && !(result.value as PageContent<"photos">).seo.index ? "" : `/${key}`].filter(Boolean);
      after(() => submitToIndexNow(changed));
    }
    return Response.json({ message: publish ? "Published successfully." : "Draft saved. Public pages are unchanged.", revision: revision + 1, hasDraft: !publish, content: result.value }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) { reportServerEvent("content_write_failed", key, error); return adminResponse("Could not save. Your changes are still in the editor.", 503); }
}
