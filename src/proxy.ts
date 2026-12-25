import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
import { analyticsEnabled, crawlerFor, isAutomationClient, scannerPath } from "@/server/security/agents";
import { logCrawl } from "@/server/analytics/crawls";

// Runs before every page and API request (static assets are excluded by the matcher below).
// 1. Vulnerability scanners probing for WordPress, PHP or .env files get an instant 404.
// 2. Scripted clients (curl, Python, headless browsers…) cannot POST to the API: forms and tracking are browser-only.
// 3. Search-engine and AI crawler visits are logged for the admin analytics page.
export function proxy(request: NextRequest, event: NextFetchEvent) {
  const { pathname } = request.nextUrl;
  if (scannerPath.test(pathname)) {
    return new NextResponse("Not found", { status: 404, headers: { "Cache-Control": "public, max-age=86400", "X-Robots-Tag": "noindex" } });
  }
  const userAgent = request.headers.get("user-agent") || "";
  if (pathname.startsWith("/api/") && request.method === "POST" && isAutomationClient(userAgent)) {
    return Response.json({ message: "Automated requests are not accepted." }, { status: 403, headers: { "Cache-Control": "no-store" } });
  }
  if (analyticsEnabled() && (request.method === "GET" || request.method === "HEAD") && !pathname.startsWith("/api/") && !pathname.startsWith("/admin")) {
    const crawler = crawlerFor(userAgent);
    if (crawler) {
      event.waitUntil(logCrawl({ bot: crawler.name, kind: crawler.kind, path: pathname, country: request.headers.get("x-vercel-ip-country") || "" }).catch(() => undefined));
    }
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|images/|icons/|fonts/|favicon\\.ico|icon\\.svg|apple-icon\\.png).*)"],
};
