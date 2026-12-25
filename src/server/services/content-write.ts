import { after, type NextRequest } from "next/server";
import { submitToIndexNow } from "@/server/seo/indexnow";
import { revalidatePath, revalidateTag } from "next/cache";
import { getAdminSession } from "@/server/auth/admin";
import { readAdminBody, sameOrigin, adminResponse } from "@/server/auth/request";
import { getDatabase } from "@/server/db/mongodb";
import { defaultHomeContent, selectContentScope, validateHomeContent } from "@/config/home-content";
import { site } from "@/config/site";
import { readHomeDocument, type HomeDocument } from "@/server/services/home-content";
import { reportServerEvent } from "@/server/monitoring";
import { readPageDocument } from "./page-content";


export async function writeContent(request: NextRequest, scope: "homepage" | "shared") {
  if (!sameOrigin(request)) return adminResponse("Invalid request origin.", 403);
  try {
    const session = await getAdminSession();
    if (!session) return adminResponse("Please sign in again.", 401);
    const input = await readAdminBody(request, 32768);
    if (!input || !Number.isSafeInteger(input.revision) || (input.revision as number) < 0) return adminResponse("The content could not be read. Reload the editor and try again.", 400);
    const action = input.action ?? "publish";
    if (action !== "draft" && action !== "publish") return adminResponse("Choose save draft or publish.", 400);
    if (!input.content || typeof input.content !== "object" || Array.isArray(input.content)) return adminResponse("Submit valid page content.", 400);
    const base = await readHomeDocument(false);
    const scopedInput = selectContentScope(input.content as typeof defaultHomeContent, scope);
    if (Object.keys(selectContentScope(defaultHomeContent, scope)).some(key => !Object.hasOwn(scopedInput, key))) return adminResponse("Some fields are missing. Reload the editor and try again.", 400);
    const projectIds = (await readPageDocument("projects")).content.items.map(item => item.id);
    const result = validateHomeContent({ ...base.content, ...scopedInput }, site.url, projectIds);
    if (!result.ok) return Response.json({ message: "Please check the highlighted fields.", errors: result.errors }, { status: 400, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
    const collection = (await getDatabase()).collection<HomeDocument>("site_content");
    const revision = input.revision as number;
    const updatedAt = new Date();
    if (scope === "homepage" && action === "publish") {
      const previous = await collection.findOne({ _id: "homepage", revision });
      if (previous?.draft && JSON.stringify(selectContentScope(previous.draft.content, "shared")) !== JSON.stringify(selectContentScope(previous.content, "shared"))) {
        try { await collection.insertOne({ _id: "shared", content: previous.content, draft: previous.draft, revision: 1, updatedAt: previous.updatedAt, updatedBy: previous.updatedBy }); }
        catch (error) { if (!(error && typeof error === "object" && "code" in error && error.code === 11000)) throw error; }
      }
    }
    if (revision === 0) {
      try { await collection.insertOne({ _id: scope, content: action === "draft" ? base.content : result.value, revision: 1, updatedAt, updatedBy: session.username, ...(action === "draft" ? { draft: { content: result.value, updatedAt } } : { publishedAt: updatedAt }) }); }
      catch (error) {
        if (error && typeof error === "object" && "code" in error && error.code === 11000) return adminResponse("This page was updated elsewhere. Reload the editor before saving again.", 409);
        throw error;
      }
    } else {
      const updated = await collection.updateOne({ _id: scope, revision }, { $set: { updatedAt, updatedBy: session.username, ...(action === "draft" ? { draft: { content: result.value, updatedAt } } : { content: result.value, publishedAt: updatedAt }) }, ...(action === "publish" ? { $unset: { draft: "" as const } } : {}), $inc: { revision: 1 } });
      if (!updated.matchedCount) return adminResponse("This page was updated elsewhere. Reload the editor before saving again.", 409);
    }
    if (action === "publish") { revalidateTag("published-home", { expire: 0 }); revalidatePath("/", "layout"); revalidatePath("/sitemap.xml"); after(() => submitToIndexNow(["/"])); }
    return Response.json({ message: action === "draft" ? "Draft saved. Your live pages have not changed." : scope === "shared" ? "Shared sections published successfully." : "Homepage published successfully.", hasDraft: action === "draft", revision: revision + 1, updatedAt: updatedAt.toISOString(), content: result.value }, { headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
  } catch (error) { reportServerEvent("content_write_failed", scope, error); return adminResponse("Your changes could not be saved. Please try again.", 503); }
}
