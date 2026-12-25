import type { NextRequest } from "next/server";
import { site } from "@/config/site";
import { adminCookie } from "@/server/auth/admin";
import { isDatabaseConfigured } from "@/server/db/mongodb";
import { buildEvent, eventsCollection, visitorBase } from "@/server/analytics/events";
import { analyticsEnabled, clientIp, crawlerFor, isAutomationClient } from "@/server/security/agents";
import { withinMemoryLimit } from "@/server/security/rate-limit";

// Receives anonymous page-view, click and engagement events from the site's own pages.
// Deliberately quiet: it always answers 204 so bots learn nothing from probing it.
export const runtime = "nodejs";
const MAX_BYTES = 4096;
const done = () => new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });

export async function POST(request: NextRequest) {
  if (!analyticsEnabled()) return done();
  const origin = request.headers.get("origin");
  const allowed = site.isConfigured ? site.url : request.nextUrl.origin;
  if ((origin && origin !== allowed) || request.headers.get("sec-fetch-site") === "cross-site") return done();
  const userAgent = request.headers.get("user-agent") || "";
  if (isAutomationClient(userAgent) || crawlerFor(userAgent)) return done();
  if (request.cookies.has(adminCookie)) return done(); // your own visits while signed in are not counted
  if (!isDatabaseConfigured() || !withinMemoryLimit(`pulse:${clientIp(request.headers)}`, 120, 60_000)) return done();
  if (Number(request.headers.get("content-length")) > MAX_BYTES) return done();
  let body: unknown;
  try {
    const text = await request.text();
    if (text.length > MAX_BYTES) return done();
    body = JSON.parse(text);
  } catch { return done(); }
  const base = visitorBase(request);
  const events = (Array.isArray(body) ? body : [body]).slice(0, 10).map((item) => buildEvent(item, request, base)).filter((event) => event !== null);
  if (!events.length) return done();
  try { await (await eventsCollection()).insertMany(events, { ordered: false }); }
  catch { console.error(JSON.stringify({ event: "analytics_write_failed" })); }
  return done();
}
