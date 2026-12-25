import { after, type NextRequest } from "next/server";
import { site } from "@/config/site";
import { isDatabaseConfigured } from "@/server/db/mongodb";
import { saveContact } from "@/server/services/contact";
import { validateContact } from "@/server/services/contact-validation";
import { notifyNewContact } from "@/server/services/contact-notification";
import { withinLimit } from "@/server/security/rate-limit";
import { clientIp } from "@/server/security/agents";

export const runtime = "nodejs";
const maxBytes = 32768;

function respond(message: string, status: number, headers: Record<string, string> = {}) {
  return Response.json({ message }, { status, headers: { "Cache-Control": "no-store", ...headers } });
}

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  const allowed = site.isConfigured ? site.url : request.nextUrl.origin;
  if (origin && origin !== allowed) return respond("This form must be submitted from this website.", 403);
  if (request.headers.get("sec-fetch-site") === "cross-site") return respond("This form must be submitted from this website.", 403);
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") return respond("Submit the form as JSON.", 415);
  if (Number(request.headers.get("content-length")) > maxBytes) return respond("Your message is too large.", 413);
  let input: unknown;
  const reader = request.body?.getReader();
  if (!reader) return respond("Enter your name, email, and message.", 400);
  try {
    const decoder = new TextDecoder();
    let bytes = 0;
    let text = "";
    while (true) {
      const chunk = await reader.read();
      if (chunk.done) break;
      bytes += chunk.value.byteLength;
      if (bytes > maxBytes) {
        await reader.cancel();
        return respond("Your message is too large.", 413);
      }
      text += decoder.decode(chunk.value, { stream: true });
    }
    input = JSON.parse(text + decoder.decode());
  } catch {
    return respond("The form could not be read. Please try again.", 400);
  } finally {
    reader.releaseLock();
  }
  const result = validateContact(input);
  if (!result.ok) return respond(result.error, 400);
  if (result.value.website) return respond("Thank you for your message.", 202);
  if (!isDatabaseConfigured()) return respond("Messages are temporarily unavailable. Please try again later.", 503);
  try {
    // Per-IP limit on top of the per-email limit in saveContact, so one machine cannot spam with many addresses.
    if (!(await withinLimit("contact-ip", clientIp(request.headers), 5, 3600))) return respond("You've sent several messages. Please try again in an hour.", 429, { "Retry-After": "3600" });
    const saved = await saveContact(result.value);
    if (!saved.saved) return respond("You've sent several messages. Please try again in an hour.", 429, { "Retry-After": "3600" });
    after(async () => {
      await notifyNewContact(saved.id, result.value, site.isConfigured ? `${site.url}/admin` : undefined);
    });
    return respond("Your message has been received. Thank you for getting in touch!", 201);
  } catch {
    console.error("Contact submission could not be saved.");
    return respond("Your message could not be saved. Please try again later.", 503);
  }
}
