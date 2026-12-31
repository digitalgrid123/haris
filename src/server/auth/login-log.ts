import "server-only";
import { createHash } from "node:crypto";
import { getDatabase } from "@/server/db/mongodb";

type LoginFailure = { at: Date; environment: string; reason: "not configured" | "username" | "password" | "username and password"; settings: string; spaces: boolean };
let index: Promise<unknown> | undefined;

/**
 * Records why a sign-in failed. Never the password or username that was typed: only which one was wrong,
 * whether it had stray spaces, and a fingerprint of the configured hash, which shows whether two
 * deployments share the same login settings. Entries are deleted after 30 days.
 */
export async function logLoginFailure(reason: LoginFailure["reason"], spaces = false) {
  const settings = createHash("sha256").update(process.env.ADMIN_PASSWORD_HASH || "").digest("hex").slice(0, 8);
  const entry: LoginFailure = { at: new Date(), environment: process.env.VERCEL_ENV || "local", reason, settings, spaces };
  console.warn(JSON.stringify({ event: "admin_login_failed", ...entry }));
  try {
    const collection = (await getDatabase()).collection<LoginFailure>("admin_login_log");
    index ||= collection.createIndex({ at: 1 }, { expireAfterSeconds: 30 * 86400 }).catch(() => { index = undefined; });
    await index;
    await collection.insertOne(entry);
  } catch {}
}
