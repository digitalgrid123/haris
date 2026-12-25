import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { getDatabase, isDatabaseConfigured } from "@/server/db/mongodb";
import { validPasswordHash } from "./password";

export const adminCookie = "haris_admin_session";
export const sessionSeconds = 8 * 60 * 60;
type AdminSession = { _id: string; username: string; credentialVersion: string; expiresAt: Date };
type LoginLimit = { _id: string; count: number; expiresAt: Date };
let indexes: Promise<unknown> | undefined;

export function adminConfigured() {
  return isDatabaseConfigured() && Boolean(process.env.ADMIN_USERNAME?.trim()) && validPasswordHash(process.env.ADMIN_PASSWORD_HASH || "");
}

function credentialVersion() {
  return createHash("sha256").update(`${process.env.ADMIN_USERNAME}:${process.env.ADMIN_PASSWORD_HASH}`).digest("hex");
}

export function sessionHash(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

async function authCollections() {
  const db = await getDatabase();
  const sessions = db.collection<AdminSession>("admin_sessions");
  const attempts = db.collection<LoginLimit>("admin_login_limits");
  if (!indexes) {
    indexes = Promise.all([
      sessions.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
      attempts.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    ]).catch((error: unknown) => { indexes = undefined; throw error; });
  }
  await indexes;
  return { sessions, attempts };
}

export async function allowLogin(username: string) {
  const { attempts } = await authCollections();
  const window = Math.floor(Date.now() / 900000);
  for (const [label, maximum] of [["all", 50], [sessionHash(username.toLowerCase()), 8]] as const) {
    const result = await attempts.findOneAndUpdate(
      { _id: `${label}:${window}` },
      { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date((window + 2) * 900000) } },
      { upsert: true, returnDocument: "after" },
    );
    if (!result || result.count > maximum) return false;
  }
  return true;
}

export async function createAdminSession() {
  const { sessions } = await authCollections();
  const token = randomBytes(32).toString("hex");
  await sessions.insertOne({
    _id: sessionHash(token),
    username: process.env.ADMIN_USERNAME!.trim(),
    credentialVersion: credentialVersion(),
    expiresAt: new Date(Date.now() + sessionSeconds * 1000),
  });
  return token;
}

export async function getAdminSession() {
  if (!adminConfigured()) return null;
  const token = (await cookies()).get(adminCookie)?.value;
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
  const { sessions } = await authCollections();
  const session = await sessions.findOne({ _id: sessionHash(token), credentialVersion: credentialVersion(), expiresAt: { $gt: new Date() } });
  return session ? { username: session.username } : null;
}

export async function revokeAdminSession() {
  const token = (await cookies()).get(adminCookie)?.value;
  if (token && /^[a-f0-9]{64}$/.test(token)) {
    const { sessions } = await authCollections();
    await sessions.deleteOne({ _id: sessionHash(token) });
  }
}

export function sessionCookieOptions() {
  return { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict" as const, path: "/", maxAge: sessionSeconds };
}
