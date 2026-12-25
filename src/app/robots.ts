import type { MetadataRoute } from "next";
import { site } from "@/config/site";

// Search engines and AI answer engines are named explicitly so it is clear they are welcome: being readable by
// ChatGPT, Perplexity, Claude, Gemini and Copilot is how a portfolio gets cited in AI answers (AEO).
const answerEngines = [
  "Googlebot", "Bingbot", "DuckDuckBot", "Applebot", "Applebot-Extended", "Google-Extended",
  "OAI-SearchBot", "ChatGPT-User", "GPTBot", "PerplexityBot", "Perplexity-User",
  "ClaudeBot", "Claude-User", "Claude-SearchBot", "meta-externalagent",
];
const privatePaths = ["/api/", "/admin"];

export default function robots(): MetadataRoute.Robots {
  if (!site.isConfigured) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: [
      { userAgent: answerEngines, allow: "/", disallow: privatePaths },
      { userAgent: "*", allow: "/", disallow: privatePaths },
    ],
    sitemap: `${site.url}/sitemap.xml`,
    host: site.url,
  };
}
