import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import {
  adminConfigured,
  adminCookie,
  allowLogin,
  createAdminSession,
  sessionCookieOptions,
} from "@/server/auth/admin";
import { equalText, verifyPassword } from "@/server/auth/password";
import {
  adminResponse,
  readAdminBody,
  sameOrigin,
} from "@/server/auth/request";
import { logLoginFailure } from "@/server/auth/login-log";
import { withinLimit } from "@/server/security/rate-limit";
import { clientIp } from "@/server/security/agents";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  if (!sameOrigin(request))
    return adminResponse("Invalid request origin.", 403);
  if (!adminConfigured()) {
    await logLoginFailure("not configured");
    return adminResponse("Admin access has not been configured.", 503);
  }
  const input = await readAdminBody(request);
  if (
    !input ||
    typeof input.username !== "string" ||
    typeof input.password !== "string" ||
    input.username.length > 100 ||
    !input.username.trim() ||
    input.password.length > 1024 ||
    !input.password
  )
    return adminResponse("Enter your username and password.", 400);
  try {
    if (!(await withinLimit("login-ip", clientIp(request.headers), 10, 900)) || !(await allowLogin(input.username.trim())))
      return adminResponse("Too many attempts. Try again in 15 minutes.", 429);
    const passwordMatches = await verifyPassword(
      input.password,
      process.env.ADMIN_PASSWORD_HASH!,
    );
    const usernameMatches = equalText(input.username.trim(), process.env.ADMIN_USERNAME!.trim());
    if (!usernameMatches || !passwordMatches) {
      await logLoginFailure(usernameMatches ? "password" : passwordMatches ? "username" : "username and password", input.password !== input.password.trim());
      return adminResponse("Incorrect username or password.", 401);
    }
    const token = await createAdminSession();
    (await cookies()).set(adminCookie, token, sessionCookieOptions());
    return adminResponse("Signed in.", 200);
  } catch {
    return adminResponse(
      "Sign-in is temporarily unavailable. Please try again.",
      503,
    );
  }
}
