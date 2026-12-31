import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { hash } from "bcryptjs";
import { site } from "@/config/site";
import { getDatabase } from "@/server/db/mongodb";
import { getCredentials, recoveryEmail, savePasswordHash } from "./credentials";

type ResetToken = { _id: string; expiresAt: Date };
export const resetMinutes = 30;
const digest = (token: string) => createHash("sha256").update(token).digest("hex");
let index: Promise<unknown> | undefined;

async function tokens() {
  const collection = (await getDatabase()).collection<ResetToken>("admin_password_resets");
  index ||= collection.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }).catch((error: unknown) => { index = undefined; throw error; });
  await index;
  return collection;
}

/** Emails a one-time link. Only a hash of the token is stored, so the database alone cannot be used to sign in. */
export async function sendResetLink(origin: string): Promise<"sent" | "not configured" | "failed"> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const recipient = await recoveryEmail();
  const sender = process.env.CONTACT_NOTIFICATION_FROM?.trim() || "Portfolio <onboarding@resend.dev>";
  if (!apiKey || !recipient || /[\r\n]/.test(sender)) return "not configured";
  const token = randomBytes(32).toString("hex");
  const collection = await tokens();
  // The token sits after "#": browsers never send that part to servers, so it stays out of logs and referrers.
  const link = `${origin}/admin/reset#${token}`;
  const username = (await getCredentials())?.username || "admin";
  const font = "font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif";
  const html = `<!DOCTYPE html><html lang="en"><body style="margin:0;background:#f5f7ff;${font};color:#10182b"><table role="presentation" width="100%"><tr><td align="center" style="padding:48px 16px"><table role="presentation" width="100%" style="max-width:480px;background:#fff;border:1px solid #d0d9ff;border-radius:18px"><tr><td style="padding:36px"><p style="margin:0 0 24px;font-size:24px;font-weight:700;letter-spacing:-1px">haris<span style="color:#ff4400">.</span></p><h1 style="margin:0 0 12px;font-size:22px">Choose a new password</h1><p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#62708a">Someone asked to reset the admin password for ${new URL(origin).host}. Your username is <b style="color:#10182b">${username.replace(/[^\w.-]/g, "")}</b>.</p><a href="${link}" style="display:inline-block;padding:14px 26px;border-radius:999px;background:#10182b;color:#fff;font-size:15px;font-weight:600;text-decoration:none">Set a new password</a><p style="margin:24px 0 0;font-size:13px;line-height:1.6;color:#62708a">The link works once and expires in ${resetMinutes} minutes. If this wasn’t you, ignore this email and your password stays the same.</p></td></tr></table></td></tr></table></body></html>`;
  const text = `Set a new admin password for ${new URL(origin).host}\n\n${link}\n\nUsername: ${username}\nThe link works once and expires in ${resetMinutes} minutes. If this wasn't you, ignore this email.`;
  await collection.insertOne({ _id: digest(token), expiresAt: new Date(Date.now() + resetMinutes * 60000) });
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: sender, to: [recipient], subject: "Reset your admin password", html, text }),
      signal: AbortSignal.timeout(10000),
      cache: "no-store",
      redirect: "error",
    });
    if (response.ok) return "sent";
    console.error(JSON.stringify({ event: "password_reset_email_rejected", status: response.status }));
  } catch { console.error(JSON.stringify({ event: "password_reset_email_failed" })); }
  await collection.deleteOne({ _id: digest(token) });
  return "failed";
}

export function passwordProblem(password: unknown) {
  if (typeof password !== "string" || password.length < 8) return "Use at least 8 characters.";
  if (Buffer.byteLength(password, "utf8") > 72) return "Use a shorter password (at most 72 characters).";
  return "";
}

/** Uses up the link, saves the password and signs out every device. */
export async function resetPassword(token: string, password: string) {
  if (!/^[a-f0-9]{64}$/.test(token)) return false;
  const collection = await tokens();
  const used = await collection.findOneAndDelete({ _id: digest(token), expiresAt: { $gt: new Date() } });
  if (!used) return false;
  await savePasswordHash(await hash(password, 12));
  const db = await getDatabase();
  await Promise.all([collection.deleteMany({}), db.collection("admin_sessions").deleteMany({}), db.collection("admin_login_limits").deleteMany({})]);
  return true;
}

export const resetOrigin = (requestOrigin: string) => (site.isConfigured ? site.url : requestOrigin);
