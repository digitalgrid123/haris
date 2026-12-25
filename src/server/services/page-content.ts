import "server-only";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { pageDefaults, validatePageContent, type PageKey, type PageContent } from "@/config/page-cms";
import { getDatabase, isDatabaseConfigured } from "@/server/db/mongodb";
import { reportServerEvent } from "@/server/monitoring";

export type PageDocument = { _id: string; content: unknown; revision: number; updatedAt: Date; updatedBy: string; draft?: { content: unknown; updatedAt: Date } };
export async function readPageDocument<K extends PageKey>(key: K, draft = false): Promise<{ content: PageContent<K>; revision: number; hasDraft: boolean; updatedAt: string | null }> {
  const document = await (await getDatabase()).collection<PageDocument>("site_content").findOne({ _id: `page:${key}` });
  const saved = draft && document?.draft ? document.draft.content : document?.content || pageDefaults[key];
  const projectIds = key === "work" || key === "resume" ? (await readPageDocument("projects")).content.items.map(item => item.id) : undefined;
  const parsed = validatePageContent(key, key === "work" && saved && typeof saved === "object" ? { ...pageDefaults.work, ...saved } : saved, projectIds);
  if (!parsed.ok) throw new Error("Invalid saved page content");
  return { content: parsed.value, revision: document?.revision || 0, hasDraft: Boolean(document?.draft), updatedAt: document?.updatedAt.toISOString() || null };
}
const readPublishedPage = <K extends PageKey>(key: K): Promise<PageContent<K>> => unstable_cache(
  async () => (await readPageDocument(key)).content,
  ["published-page-v2", key],
  { revalidate: 300, tags: [`published-page:${key}`] },
)();

export const getPageContent = cache(async <K extends PageKey>(key: K): Promise<PageContent<K>> => {
  if (!isDatabaseConfigured()) return structuredClone(pageDefaults[key]);
  try { return await readPublishedPage(key); }
  catch (error) {
    reportServerEvent("content_read_failed", key, error);
    if (process.env.NEXT_PHASE === "phase-production-build") return structuredClone(pageDefaults[key]);
    throw error;
  }
});

/** When each content document was last published (used for sitemap lastmod and structured-data freshness). */
export const getContentDates = cache(unstable_cache(
  async (): Promise<Record<string, string>> => {
    if (!isDatabaseConfigured()) return {};
    const documents = await (await getDatabase()).collection<{ _id: string; updatedAt?: Date; publishedAt?: Date }>("site_content").find({}, { projection: { updatedAt: 1, publishedAt: 1 } }).toArray();
    return Object.fromEntries(documents.map((document) => [document._id, (document.publishedAt || document.updatedAt || new Date(0)).toISOString()]));
  },
  ["content-dates-v1"],
  { revalidate: 300, tags: ["published-home", "published-page:projects", "published-page:work", "published-page:about", "published-page:resume", "published-page:photos"] },
));
