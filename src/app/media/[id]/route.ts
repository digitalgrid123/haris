import { Binary, ObjectId } from "mongodb";
import { getDatabase } from "@/server/db/mongodb";

export const runtime = "nodejs";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  // Audio and video addresses end in their file type, for example /media/<id>.mp3.
  const id = (await params).id.match(/^([a-f0-9]{24})(?:\.(?:mp3|m4a|wav|ogg|mp4|webm))?$/)?.[1];
  if (!id) return new Response("File not found.", { status: 404 });
  try {
    const file = await (await getDatabase()).collection<{ data: Binary; contentType?: string }>("media_assets").findOne({ _id: new ObjectId(id) }, { projection: { data: 1, contentType: 1 } });
    if (!file) return new Response("File not found.", { status: 404 });
    const bytes = new Uint8Array(file.data.buffer);
    const contentType = file.contentType || "image/webp";
    const headers: Record<string, string> = { "Content-Type": contentType, "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff", "Content-Disposition": contentType === "image/webp" ? 'inline; filename="portfolio-image.webp"' : "inline" };
    if (contentType.startsWith("image/")) return new Response(bytes, { headers });
    // Safari only plays, and every browser only seeks, when byte ranges work.
    headers["Accept-Ranges"] = "bytes";
    const range = request.headers.get("range")?.match(/^bytes=(\d*)-(\d*)$/);
    if (!range || (!range[1] && !range[2])) return new Response(bytes, { headers });
    const size = bytes.byteLength;
    const start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
    const end = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
    if (start > end || start >= size) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
    return new Response(bytes.subarray(start, end + 1), { status: 206, headers: { ...headers, "Content-Range": `bytes ${start}-${end}/${size}` } });
  } catch { return new Response("File temporarily unavailable.", { status: 503, headers: { "Cache-Control": "no-store" } }); }
}
