// Records crawler visits (search engines, AI assistants, link previews). Imported by the request proxy,
// so it uses the shared connection module rather than the "server-only" one.
import { getDatabase, isDatabaseConfigured } from "@/server/db/connection";
import type { CrawlerKind } from "@/server/security/agents";

export type CrawlEntry = { ts: Date; bot: string; kind: CrawlerKind; path: string; status?: number; country: string };

const RETENTION_DAYS = 90;
const MAX_WRITES_PER_MINUTE = 120; // per server instance; spoofed "bot" floods can't fill the database
const budget = { minute: 0, used: 0 };
let indexes: Promise<unknown> | undefined;

export async function logCrawl(entry: Omit<CrawlEntry, "ts">) {
  if (!isDatabaseConfigured()) return;
  const minute = Math.floor(Date.now() / 60000);
  if (budget.minute !== minute) { budget.minute = minute; budget.used = 0; }
  if (++budget.used > MAX_WRITES_PER_MINUTE) return;
  const collection = (await getDatabase()).collection<CrawlEntry>("analytics_crawls");
  indexes ||= Promise.all([
    collection.createIndex({ ts: 1 }, { expireAfterSeconds: RETENTION_DAYS * 86400 }),
    collection.createIndex({ bot: 1, ts: -1 }),
  ]).catch((error: unknown) => { indexes = undefined; throw error; });
  await indexes;
  await collection.insertOne({ ts: new Date(), ...entry, path: entry.path.slice(0, 200) });
}
