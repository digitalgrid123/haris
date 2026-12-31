import type { NextRequest } from "next/server";
import { adminResponse, sameOrigin } from "@/server/auth/request";
import { resetOrigin, sendResetLink } from "@/server/auth/reset";
import { clientIp } from "@/server/security/agents";
import { withinLimit } from "@/server/security/rate-limit";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return adminResponse("Invalid request origin.", 403);
  try {
    if (!(await withinLimit("reset-ip", clientIp(request.headers), 3, 900)) || !(await withinLimit("reset-all", "all", 6, 3600))) return adminResponse("Too many requests. Try again later.", 429);
    const result = await sendResetLink(resetOrigin(request.nextUrl.origin));
    if (result === "sent") return adminResponse("Check your inbox. The link is on its way to the owner’s email address.", 200);
    return adminResponse(result === "not configured" ? "Email is not set up on this site yet." : "The email could not be sent. Try again in a few minutes.", 503);
  } catch { return adminResponse("The email could not be sent. Try again in a few minutes.", 503); }
}
