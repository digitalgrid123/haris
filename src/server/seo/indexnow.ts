import "server-only";
import { site } from "@/config/site";

/** Set INDEXNOW_KEY (8–128 letters, digits or dashes) to enable instant re-crawl requests to Bing and Yandex. */
export function indexNowKey() {
  const key = process.env.INDEXNOW_KEY?.trim() || "";
  return /^[A-Za-z0-9-]{8,128}$/.test(key) ? key : "";
}

/** Tells IndexNow search engines that these pages changed, so new content shows up within hours instead of weeks. */
export async function submitToIndexNow(paths: string[]) {
  const key = indexNowKey();
  if (!key || !site.isConfigured || !paths.length) return;
  const host = new URL(site.url).hostname;
  try {
    const response = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host, key, keyLocation: `${site.url}/indexnow.txt`, urlList: [...new Set(paths)].map((path) => new URL(path, site.url).href) }),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok && response.status !== 202) console.error(JSON.stringify({ event: "indexnow_rejected", status: response.status }));
  } catch {
    console.error(JSON.stringify({ event: "indexnow_failed" }));
  }
}
