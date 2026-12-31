import "server-only";
import type { NextRequest } from "next/server";
import { getDatabase } from "@/server/db/mongodb";
import { site } from "@/config/site";
import { clientIp } from "@/server/security/agents";
import { privateKey } from "@/server/security/rate-limit";

/** "impression": a blog post card was on screen for a second. `path` is where, `href` is the post. */
export type EventType = "pageview" | "click" | "engage" | "impression";
export type ClickKind = "outbound" | "contact" | "internal" | "download" | "button";

export type AnalyticsEvent = {
  ts: Date;
  type: EventType;
  vid: string; // anonymous visitor id: hash of IP + browser, rotated every day, never reversible
  pv: string; // id of the page view an event belongs to
  path: string;
  entry?: boolean; // first page of a visit (the only page view that carries the traffic source)
  title?: string;
  source?: string;
  medium?: string;
  campaign?: string;
  referrer?: string;
  country: string;
  region: string;
  city: string;
  device: string;
  browser: string;
  os: string;
  lang?: string;
  screen?: number;
  kind?: ClickKind;
  label?: string;
  href?: string;
  section?: string;
  seconds?: number;
  scroll?: number;
};

const RETENTION_DAYS = 395;
let indexes: Promise<unknown> | undefined;

export async function eventsCollection() {
  const collection = (await getDatabase()).collection<AnalyticsEvent>("analytics_events");
  indexes ||= Promise.all([
    collection.createIndex({ ts: 1 }, { expireAfterSeconds: RETENTION_DAYS * 86400 }),
    collection.createIndex({ type: 1, ts: -1 }),
    collection.createIndex({ vid: 1, ts: 1 }),
    collection.createIndex({ path: 1, ts: -1 }),
    collection.createIndex({ href: 1, ts: -1 }, { partialFilterExpression: { href: { $exists: true } } }),
  ]).catch((error: unknown) => { indexes = undefined; throw error; });
  await indexes;
  return collection;
}

// ---- request details -------------------------------------------------------------------------------

function header(request: NextRequest, name: string) {
  const value = request.headers.get(name) || "";
  try { return decodeURIComponent(value).slice(0, 80); } catch { return value.slice(0, 80); }
}

export function describeAgent(userAgent: string) {
  const device = /iPad|Tablet|PlayBook|Silk|Android(?!.*Mobile)/i.test(userAgent) ? "Tablet" : /Mobi|iPhone|iPod|Android/i.test(userAgent) ? "Mobile" : "Desktop";
  const browser = /Edg(?:e|A|iOS)?\//.test(userAgent) ? "Edge" : /OPR\/|Opera/.test(userAgent) ? "Opera" : /SamsungBrowser/.test(userAgent) ? "Samsung Internet" : /Firefox|FxiOS/.test(userAgent) ? "Firefox" : /CriOS|Chrome\//.test(userAgent) ? "Chrome" : /Safari\//.test(userAgent) ? "Safari" : "Other";
  const os = /Windows/.test(userAgent) ? "Windows" : /iPhone|iPad|iPod/.test(userAgent) ? "iOS" : /Mac OS X/.test(userAgent) ? "macOS" : /Android/.test(userAgent) ? "Android" : /CrOS/.test(userAgent) ? "ChromeOS" : /Linux/.test(userAgent) ? "Linux" : "Other";
  return { device, browser, os };
}

const knownSources: [RegExp, string][] = [
  [/gemini\.google\.com$/, "Gemini"], [/(^|\.)google\./, "Google"], [/(^|\.)bing\.com$/, "Bing"], [/duckduckgo\.com$/, "DuckDuckGo"], [/(^|\.)yahoo\./, "Yahoo"], [/yandex\./, "Yandex"],
  [/chatgpt\.com$|chat\.openai\.com$/, "ChatGPT"], [/perplexity\.ai$/, "Perplexity"], [/claude\.ai$/, "Claude"], [/copilot\.microsoft\.com$/, "Copilot"],
  [/linkedin\.com$|lnkd\.in$/, "LinkedIn"], [/(^|\.)x\.com$|twitter\.com$|^t\.co$/, "X"], [/facebook\.com$|fb\.me$|^l\.facebook/, "Facebook"], [/instagram\.com$/, "Instagram"],
  [/github\.com$/, "GitHub"], [/whatsapp\.(com|net)$|wa\.me$/, "WhatsApp"], [/reddit\.com$/, "Reddit"], [/youtube\.com$/, "YouTube"], [/upwork\.com$/, "Upwork"],
];

// First match wins: Gemini lives under google.com, so it is listed before the general Google rule.
function sourceFor(host: string) {
  for (const [pattern, name] of knownSources) if (pattern.test(host)) return name;
  return host.replace(/^www\./, "");
}

const clean = (value: unknown, max: number) => (typeof value === "string" ? value.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max) : "");
const cleanPath = (value: unknown) => {
  const path = clean(value, 300).split(/[?#]/)[0];
  return /^\/(?!\/)[^\s]{0,200}$/.test(path) && !path.startsWith("/admin") && !path.startsWith("/api") ? path : "";
};
const number = (value: unknown, min: number, max: number) => (typeof value === "number" && Number.isFinite(value) ? Math.round(Math.min(max, Math.max(min, value))) : undefined);

/** Turns one untrusted browser event into a stored event, or null if it is malformed. */
export function buildEvent(raw: unknown, request: NextRequest, base: Pick<AnalyticsEvent, "vid" | "country" | "region" | "city" | "device" | "browser" | "os">): AnalyticsEvent | null {
  if (!raw || typeof raw !== "object") return null;
  const input = raw as Record<string, unknown>;
  const type = input.type;
  if (type !== "pageview" && type !== "click" && type !== "engage" && type !== "impression") return null;
  const pv = clean(input.pv, 32);
  const path = cleanPath(input.path);
  if (!/^[a-z0-9]{8,32}$/i.test(pv) || !path) return null;
  const event: AnalyticsEvent = { ts: new Date(), type, pv, path, ...base };

  if (type === "pageview") {
    event.title = clean(input.title, 120) || undefined;
    event.lang = clean(input.lang, 20) || undefined;
    event.screen = number(input.screen, 200, 8000);
    event.entry = input.entry === true;
    if (event.entry) {
      const params = new URLSearchParams(clean(input.search, 400));
      const utmSource = clean(params.get("utm_source"), 60);
      let referrerHost = "";
      try { const referrer = new URL(clean(input.referrer, 400)); if (/^https?:$/.test(referrer.protocol)) referrerHost = referrer.hostname.toLowerCase(); } catch {}
      const ownHost = site.isConfigured ? new URL(site.url).hostname.replace(/^www\./, "") : request.nextUrl.hostname;
      if (referrerHost.replace(/^www\./, "") === ownHost) referrerHost = "";
      event.referrer = referrerHost || undefined;
      event.source = utmSource ? utmSource.toLowerCase() : referrerHost ? sourceFor(referrerHost) : "Direct";
      event.medium = clean(params.get("utm_medium"), 60) || undefined;
      event.campaign = clean(params.get("utm_campaign"), 80) || undefined;
    }
  } else if (type === "impression") {
    const post = cleanPath(input.href);
    if (!/^\/blog\/[a-z0-9-]{1,80}$/.test(post)) return null;
    event.href = post;
  } else if (type === "click") {
    const kind = input.kind;
    if (kind !== "outbound" && kind !== "contact" && kind !== "internal" && kind !== "download" && kind !== "button") return null;
    event.kind = kind;
    event.label = clean(input.label, 80) || undefined;
    event.section = clean(input.section, 40) || undefined;
    const href = clean(input.href, 300);
    // Keep only the destination, never query strings (they can carry personal data such as emails).
    event.href = kind === "contact" ? (href.startsWith("tel:") ? "Phone" : "Email") : href.split(/[?#]/)[0] || undefined;
  } else {
    event.seconds = number(input.seconds, 0, 1800);
    event.scroll = number(input.scroll, 0, 100);
    if (!event.seconds && !event.scroll) return null;
  }
  return event;
}

export function visitorBase(request: NextRequest) {
  const userAgent = request.headers.get("user-agent") || "";
  const day = new Date().toISOString().slice(0, 10);
  return {
    vid: privateKey("visitor", day, clientIp(request.headers), userAgent).slice(0, 16),
    country: header(request, "x-vercel-ip-country").toUpperCase(),
    region: header(request, "x-vercel-ip-country-region"),
    city: header(request, "x-vercel-ip-city"),
    ...describeAgent(userAgent),
  };
}
