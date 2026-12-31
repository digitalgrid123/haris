import "server-only";
import { getDatabase, isDatabaseConfigured } from "@/server/db/mongodb";
import { validPasswordHash } from "./password";

export type StoredCredentials = { _id: "owner"; username: string; passwordHash: string; recoveryEmail?: string; updatedAt: Date };
export type Credentials = { username: string; passwordHash: string };

const stored = async () => (await getDatabase()).collection<StoredCredentials>("admin_credentials");

/**
 * The login saved in the database is used by every deployment. ADMIN_USERNAME and ADMIN_PASSWORD_HASH
 * are only the starting point, for a new installation with nothing saved yet.
 */
export async function getCredentials(): Promise<Credentials | null> {
  if (!isDatabaseConfigured()) return null;
  const saved = await (await stored()).findOne({ _id: "owner" });
  if (saved && validPasswordHash(saved.passwordHash)) return { username: saved.username, passwordHash: saved.passwordHash };
  const username = process.env.ADMIN_USERNAME?.trim() || "";
  const passwordHash = process.env.ADMIN_PASSWORD_HASH || "";
  return username && validPasswordHash(passwordHash) ? { username, passwordHash } : null;
}

export async function savePasswordHash(passwordHash: string) {
  const username = (await getCredentials())?.username || process.env.ADMIN_USERNAME?.trim() || "admin";
  await (await stored()).updateOne({ _id: "owner" }, { $set: { username, passwordHash, updatedAt: new Date() } }, { upsert: true });
  return username;
}

/** Reset links only ever go to the owner's address from the settings, never to one typed into the page. */
export async function recoveryEmail() {
  const email = process.env.ADMIN_EMAIL?.trim() || process.env.CONTACT_NOTIFICATION_EMAIL?.trim() || (await (await stored()).findOne({ _id: "owner" }))?.recoveryEmail || "";
  return /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email) ? email : "";
}
