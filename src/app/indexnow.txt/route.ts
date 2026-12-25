import { indexNowKey } from "@/server/seo/indexnow";

// IndexNow key file: Bing (which powers ChatGPT search), Yandex and others fetch it to verify pings from this site.
export function GET() {
  const key = indexNowKey();
  return key ? new Response(key, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" } }) : new Response("Not found", { status: 404 });
}
