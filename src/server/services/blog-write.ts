import "server-only";
import { after, type NextRequest } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { blogPath, validSlug, validateBlogPost } from "@/config/blog";
import { getAdminSession } from "@/server/auth/admin";
import { adminResponse, readAdminBody, sameOrigin } from "@/server/auth/request";
import { reportServerEvent } from "@/server/monitoring";
import { submitToIndexNow } from "@/server/seo/indexnow";
import { blogCollection, blogTag, type BlogDocument } from "./blog";

const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });

/** Refreshes only the blog and the files that list it; the portfolio pages are untouched. */
function refresh(slug: string) {
  revalidateTag(blogTag, { expire: 0 });
  for (const path of ["/blog", blogPath(slug), "/blog/rss.xml", "/sitemap.xml", "/llms.txt", "/llms-full.txt"]) revalidatePath(path);
  after(() => submitToIndexNow([blogPath(slug), "/blog"]));
}

async function handle(request: NextRequest, slug: string, work: (username: string) => Promise<Response>) {
  if (!sameOrigin(request)) return adminResponse("Invalid request origin.", 403);
  if (!validSlug(slug)) return adminResponse("Use lowercase letters, numbers and dashes for the address.", 400);
  try {
    const session = await getAdminSession();
    return session ? await work(session.username) : adminResponse("Please sign in again.", 401);
  } catch (error) { reportServerEvent("content_write_failed", "blog", error); return adminResponse("Your changes could not be saved. Please try again.", 503); }
}

export const savePost = (request: NextRequest, slug: string) => handle(request, slug, async (username) => {
  const input = await readAdminBody(request, 400000);
  if (!input || !Number.isSafeInteger(input.revision) || (input.revision as number) < 0) return adminResponse("The post could not be read. Reload the editor and try again.", 400);
  const { action } = input;
  if (action !== "draft" && action !== "publish" && action !== "unpublish") return adminResponse("Choose save draft, publish or unpublish.", 400);
  const revision = input.revision as number;
  const collection = await blogCollection();
  const existing = await collection.findOne({ _id: slug });
  if (existing ? existing.revision !== revision : revision !== 0) return adminResponse(revision === 0 ? "A post already uses this address. Choose another." : "This post was updated elsewhere. Reload the editor before saving again.", 409);
  const result = validateBlogPost(input.content, action === "publish");
  if (!result.ok) return json({ message: "Please check the highlighted fields.", errors: result.errors }, 400);
  const now = new Date();
  const document: BlogDocument = {
    ...(existing || { _id: slug, published: false, createdAt: now }),
    revision: revision + 1,
    updatedAt: now,
    updatedBy: username,
    ...(action === "publish"
      ? { published: true, content: result.value, draft: undefined, publishedAt: existing?.publishedAt || now, modifiedAt: now }
      : { draft: result.value, ...(action === "unpublish" ? { published: false } : {}) }),
  };
  if (document.draft === undefined) delete document.draft;
  if (existing) {
    const updated = await collection.replaceOne({ _id: slug, revision }, document);
    if (!updated.matchedCount) return adminResponse("This post was updated elsewhere. Reload the editor before saving again.", 409);
  } else {
    try { await collection.insertOne(document); }
    catch (error) { if (error && typeof error === "object" && "code" in error && error.code === 11000) return adminResponse("A post already uses this address. Choose another.", 409); throw error; }
  }
  if (action !== "draft") refresh(slug);
  return json({ message: action === "publish" ? "Published." : action === "unpublish" ? "Taken offline. The text is kept as a draft." : document.published ? "Draft saved. The live post has not changed." : "Draft saved.", revision: revision + 1, published: document.published, hasDraft: Boolean(document.draft), content: result.value });
});

export const deletePost = (request: NextRequest, slug: string) => handle(request, slug, async () => {
  const input = await readAdminBody(request);
  if (input?.confirm !== true) return adminResponse("Confirm the deletion.", 400);
  const result = await (await blogCollection()).deleteOne({ _id: slug });
  if (!result.deletedCount) return adminResponse("This post no longer exists.", 404);
  refresh(slug);
  return json({ message: "Post deleted." });
});
