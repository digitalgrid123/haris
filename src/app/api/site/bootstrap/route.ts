import { getHomeContent } from "@/server/services/home-content";
import { withCurrentYear } from "@/config/year";
import { getPageContent } from "@/server/services/page-content";
import { pageDefaults, type PageKey } from "@/config/page-cms";

export async function GET() {
  const [home] = await Promise.all([
    getHomeContent(),
    // Warm published content only; one unavailable page must not block entry.
    Promise.allSettled((Object.keys(pageDefaults) as PageKey[]).map(key => getPageContent(key))),
  ]);
  return Response.json({ title: home.coverTitle, year: withCurrentYear(home.coverYear) }, {
    headers: { "Cache-Control": "no-store" },
  });
}
