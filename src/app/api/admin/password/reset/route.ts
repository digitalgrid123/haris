import type { NextRequest } from "next/server";
import { adminResponse, readAdminBody, sameOrigin } from "@/server/auth/request";
import { passwordProblem, resetPassword } from "@/server/auth/reset";
import { clientIp } from "@/server/security/agents";
import { withinLimit } from "@/server/security/rate-limit";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return adminResponse("Invalid request origin.", 403);
  try {
    if (!(await withinLimit("reset-use", clientIp(request.headers), 10, 900))) return adminResponse("Too many attempts. Try again in 15 minutes.", 429);
    const input = await readAdminBody(request);
    const problem = passwordProblem(input?.password);
    if (problem) return adminResponse(problem, 400);
    if (typeof input?.token !== "string" || !(await resetPassword(input.token, input.password as string))) return adminResponse("This link has expired or was already used. Ask for a new one.", 400);
    return adminResponse("Your new password is saved. Sign in to continue.", 200);
  } catch { return adminResponse("The password could not be saved. Please try again.", 503); }
}
