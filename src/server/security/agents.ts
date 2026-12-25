// User-agent and IP helpers shared by the request proxy and API routes (no "server-only": the proxy imports it).

export type CrawlerKind = "search" | "ai" | "social" | "seo" | "other";

// Order matters: the first match wins, so specific names come before generic ones.
const crawlers: [RegExp, string, CrawlerKind][] = [
  [/Googlebot-Image/i, "Googlebot Images", "search"],
  [/Googlebot|Google-InspectionTool|GoogleOther/i, "Googlebot", "search"],
  [/Google-Extended/i, "Google AI (Gemini)", "ai"],
  [/bingbot|BingPreview|msnbot/i, "Bingbot", "search"],
  [/OAI-SearchBot/i, "ChatGPT Search", "ai"],
  [/ChatGPT-User/i, "ChatGPT (user browsing)", "ai"],
  [/GPTBot/i, "OpenAI GPTBot", "ai"],
  [/PerplexityBot|Perplexity-User/i, "Perplexity", "ai"],
  [/Claude-SearchBot|Claude-User|ClaudeBot|anthropic-ai/i, "Claude", "ai"],
  [/Applebot-Extended/i, "Apple AI", "ai"],
  [/Applebot/i, "Applebot", "search"],
  [/meta-externalagent|FacebookBot/i, "Meta AI", "ai"],
  [/CCBot/i, "Common Crawl", "ai"],
  [/Amazonbot/i, "Amazonbot", "ai"],
  [/Bytespider/i, "Bytespider (TikTok)", "ai"],
  [/cohere-ai|YouBot|DuckAssistBot|MistralAI-User/i, "Other AI assistant", "ai"],
  [/DuckDuckBot/i, "DuckDuckGo", "search"],
  [/YandexBot|Yandex/i, "Yandex", "search"],
  [/Baiduspider/i, "Baidu", "search"],
  [/LinkedInBot/i, "LinkedIn preview", "social"],
  [/facebookexternalhit|Facebot/i, "Facebook preview", "social"],
  [/Twitterbot/i, "X preview", "social"],
  [/WhatsApp/i, "WhatsApp preview", "social"],
  [/Slackbot|Discordbot|TelegramBot|Pinterest|redditbot|SkypeUriPreview/i, "Chat / social preview", "social"],
  [/AhrefsBot|SemrushBot|MJ12bot|DotBot|DataForSeoBot|BLEXBot|serpstatbot|SeznamBot|PetalBot/i, "SEO tool", "seo"],
];

export function crawlerFor(userAgent: string): { name: string; kind: CrawlerKind } | null {
  for (const [pattern, name, kind] of crawlers) if (pattern.test(userAgent)) return { name, kind };
  if (/bot\b|crawler|spider|crawl|slurp|preview|fetcher|monitor|uptime|lighthouse|pagespeed/i.test(userAgent)) return { name: "Other bot", kind: "other" };
  return null;
}

/** Scripted HTTP clients and headless browsers: fine for reading pages, never for submitting forms. */
export function isAutomationClient(userAgent: string) {
  return !userAgent.trim() || /curl|wget|python|aiohttp|httpx|go-http-client|java\/|okhttp|libwww|scrapy|httpie|node-fetch|undici|axios|postman|insomnia|headlesschrome|phantomjs|puppeteer|playwright|selenium|zgrab|masscan|nikto|sqlmap|nuclei/i.test(userAgent);
}

/** The visitor's IP. Vercel overwrites x-forwarded-for, so its first entry can be trusted there. */
export function clientIp(headers: Headers) {
  return (headers.get("x-real-ip") || headers.get("x-forwarded-for")?.split(",")[0] || "").trim() || "unknown";
}

/** Paths that only vulnerability scanners ask for on a Next.js site. Answered with a cheap 404. */
export const scannerPath = /^\/(?:wp-|wordpress|xmlrpc\.php|phpmyadmin|pma|cgi-bin|vendor\/|\.env|\.git|\.svn|\.hg|\.aws|\.ssh|\.DS_Store|config\.(?:json|php|yml)|server-status|actuator|boaform|HNAP1|owa\/|autodiscover|telescope|debug|_profiler|console\/|solr\/|jenkins|\.vscode|backup|db\.sql|dump\.sql)|\.(?:php\d?|asp|aspx|jsp|cgi|env|ini|sql|bak|old|swp)$/i;

/**
 * Only the real production site records analytics. Local development (which shares the production database)
 * and Vercel preview deployments are skipped so they never mix into real visitor numbers.
 */
export function analyticsEnabled() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "";
  const configured = /^https:\/\//.test(siteUrl) && !/example\.com|localhost|127\.0\.0\.1/.test(siteUrl);
  const vercelEnv = process.env.VERCEL_ENV;
  return configured && (!vercelEnv || vercelEnv === "production");
}
