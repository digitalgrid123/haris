import "server-only";
import { createHash } from "node:crypto";
import { getDatabase } from "@/server/db/mongodb";

type Counter = { _id: string; count: number; expiresAt: Date };
let indexReady: Promise<string> | undefined;

/** One-way hash so rate-limit keys and visitor ids never contain a raw IP address. */
export function privateKey(...parts: string[]) {
  const salt = process.env.ANALYTICS_SALT?.trim() || process.env.ADMIN_PASSWORD_HASH || process.env.MONGODB_URI || "portfolio";
  return createHash("sha256").update(`${salt}|${parts.join("|")}`).digest("hex");
}

/**
 * Fixed-window limit shared by every server instance (stored in MongoDB with a TTL index).
 * Returns false once `limit` requests have been made for this bucket and key inside the window.
 */
export async function withinLimit(bucket: string, key: string, limit: number, windowSeconds: number) {
  const collection = (await getDatabase()).collection<Counter>("rate_limits");
  indexReady ||= collection.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }).catch((error: unknown) => { indexReady = undefined; throw error; });
  await indexReady;
  const window = Math.floor(Date.now() / (windowSeconds * 1000));
  const result = await collection.findOneAndUpdate(
    { _id: `${bucket}:${privateKey(key).slice(0, 32)}:${window}` },
    { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date((window + 2) * windowSeconds * 1000) } },
    { upsert: true, returnDocument: "after" },
  );
  return Boolean(result && result.count <= limit);
}

/** Cheap per-instance limiter for high-volume endpoints (no database write per request). */
const memory = new Map<string, { count: number; resetAt: number }>();
export function withinMemoryLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  if (memory.size > 5000) for (const [k, v] of memory) if (v.resetAt < now) memory.delete(k);
  const entry = memory.get(key);
  if (!entry || entry.resetAt < now) { memory.set(key, { count: 1, resetAt: now + windowMs }); return true; }
  entry.count += 1;
  return entry.count <= limit;
}
