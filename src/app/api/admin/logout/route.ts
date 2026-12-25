import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import {
  adminCookie,
  revokeAdminSession,
  sessionCookieOptions,
} from "@/server/auth/admin";
import { adminResponse, sameOrigin } from "@/server/auth/request";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  if (!sameOrigin(request))
    return adminResponse("Invalid request origin.", 403);
  try {
    await revokeAdminSession();
    (await cookies()).set(adminCookie, "", {
      ...sessionCookieOptions(),
      maxAge: 0,
    });
    return adminResponse("Signed out.", 200);
  } catch {
    return adminResponse("Could not sign out. Please try again.", 503);
  }
}
