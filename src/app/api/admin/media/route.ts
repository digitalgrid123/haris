import { Binary } from "mongodb";
import type { NextRequest } from "next/server";
import { getAdminSession } from "@/server/auth/admin";
import { sameOrigin, adminResponse } from "@/server/auth/request";
import { getDatabase } from "@/server/db/mongodb";
import { maxImageBytes, prepareImage, sniffMedia } from "@/server/services/image-upload";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return adminResponse("Invalid request origin.", 403);
  try {
    const session = await getAdminSession();
    if (!session) return adminResponse("Please sign in again.", 401);
    const contentType = request.headers.get("content-type") || "";
    if (!contentType.startsWith("multipart/form-data;")) return adminResponse("Choose an image to upload.", 400);
    const maxRequestBytes = maxImageBytes + 65536;
    if (Number(request.headers.get("content-length")) > maxRequestBytes) return adminResponse("Choose an image smaller than 4 MB.", 413);
    const reader = request.body?.getReader();
    if (!reader) return adminResponse("Choose an image to upload.", 400);
    const chunks: Uint8Array[] = [];
    let size = 0;
    try {
      while (true) {
        const chunk = await reader.read();
        if (chunk.done) break;
        size += chunk.value.byteLength;
        if (size > maxRequestBytes) { await reader.cancel(); return adminResponse("Choose an image smaller than 4 MB.", 413); }
        chunks.push(chunk.value);
      }
    } finally { reader.releaseLock(); }
    let form: FormData;
    try { form = await new Response(Buffer.concat(chunks), { headers: { "Content-Type": contentType } }).formData(); }
    catch { return adminResponse("The upload could not be read. Choose the file again.", 400); }
    const file = form.get("file");
    if (!(file instanceof File) || form.getAll("file").length !== 1) return adminResponse("Choose one image to upload.", 400);
    if (file.size > maxImageBytes) return adminResponse("Choose an image smaller than 4 MB.", 413);
    const collection = (await getDatabase()).collection("media_assets");
    // Blog posts may also upload short audio and video files (?kind=media). The type comes from the bytes, not the name.
    const bytes = new Uint8Array(await file.arrayBuffer());
    const media = request.nextUrl.searchParams.get("kind") === "media" ? sniffMedia(bytes) : null;
    if (media) {
      if (await collection.countDocuments({ contentType: { $not: /^image\// } }) >= 40) return adminResponse("The library has reached its limit of 40 audio and video files.", 409);
      const saved = await collection.insertOne({ data: new Binary(bytes), contentType: media.contentType, bytes: bytes.byteLength, createdAt: new Date(), uploadedBy: session.username });
      return Response.json({ url: `/media/${saved.insertedId.toHexString()}.${media.extension}` }, { status: 201, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
    }
    let image;
    try { image = await prepareImage(bytes); }
    catch { return adminResponse("Use a valid, static JPEG, PNG, WebP, or AVIF under 4 MB and 20 megapixels.", 400); }
    if (await collection.countDocuments({ contentType: /^image\// }) >= 100) return adminResponse("The media library has reached its 100-image limit.", 409);
    const saved = await collection.insertOne({ data: new Binary(image.data), width: image.width, height: image.height, contentType: "image/webp", bytes: image.data.byteLength, createdAt: new Date(), uploadedBy: session.username });
    return Response.json({ url: `/media/${saved.insertedId.toHexString()}`, width: image.width, height: image.height }, { status: 201, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
  } catch { return adminResponse("The image could not be uploaded. Please try again.", 503); }
}
