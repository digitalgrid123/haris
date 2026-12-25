import "server-only";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { defaultHomeContent, selectContentScope, validateHomeContent, type HomeContent } from "@/config/home-content";
import { site } from "@/config/site";
import { getDatabase, isDatabaseConfigured } from "@/server/db/mongodb";
import { reportServerEvent } from "@/server/monitoring";
import { readPageDocument } from "./page-content";

export type HomeDocument = { _id: string; content: HomeContent; revision: number; updatedAt: Date; updatedBy: string; publishedAt?: Date; draft?: { content: HomeContent; updatedAt: Date } };

export async function readHomeDocument(includeDraft = false, scope: "homepage" | "shared" = "homepage") {
  const documents = await (await getDatabase()).collection<HomeDocument>("site_content").find({ _id: { $in: ["homepage", "shared"] } }).toArray();
  const homepage = documents.find(document => document._id === "homepage");
  const shared = documents.find(document => document._id === "shared");
  const document = scope === "shared" ? shared : homepage;
  const published = { ...defaultHomeContent, ...homepage?.content, ...(shared ? selectContentScope(shared.content, "shared") : {}) };
  const draft = includeDraft ? document?.draft?.content || (scope === "shared" && !shared ? homepage?.draft?.content : undefined) : undefined;
  const projectIds = (await readPageDocument("projects")).content.items.map(item => item.id);
  const result = validateHomeContent({ ...published, ...(draft ? selectContentScope(draft, scope) : {}) }, site.url, projectIds);
  if (!result.ok) throw new Error("Saved homepage content is invalid");
  const legacyDraft = scope === "shared" && !shared && draft && JSON.stringify(selectContentScope(draft, "shared")) !== JSON.stringify(selectContentScope(published, "shared"));
  return { content: result.value, revision: document?.revision || 0, updatedAt: document?.updatedAt.toISOString() || null, hasDraft: Boolean(document?.draft || legacyDraft) };
}

export async function readContentPreview() {
  const [homepage, shared] = await Promise.all([readHomeDocument(true), readHomeDocument(true, "shared")]);
  return { ...homepage, content: { ...homepage.content, ...selectContentScope(shared.content, "shared") }, hasDraft: homepage.hasDraft || shared.hasDraft };
}

// Keep this separate from preview reads and cache successful published reads only.
const readPublishedHome = unstable_cache(
  async () => (await readHomeDocument()).content,
  ["published-home-v2"],
  { revalidate: 300, tags: ["published-home"] },
);

export const getHomeContent = cache(async () => {
  if (!isDatabaseConfigured()) return { ...defaultHomeContent };
  try { return await readPublishedHome(); }
  catch (error) {
    reportServerEvent("homepage_fallback", "homepage", error);
    // Keep the page indexable: the defaults are real profile content, and a noindex served during a short
    // database outage can drop the homepage from search results for days.
    return { ...defaultHomeContent };
  }
});
