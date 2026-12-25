import { Binary, ObjectId } from "mongodb";
import { getDatabase } from "@/server/db/mongodb";

export const runtime = "nodejs";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[a-f0-9]{24}$/.test(id)) return new Response("Image not found.", { status: 404 });
  try {
    const image = await (await getDatabase()).collection<{ data: Binary }>("media_assets").findOne({ _id: new ObjectId(id) }, { projection: { data: 1 } });
    if (!image) return new Response("Image not found.", { status: 404 });
    return new Response(new Uint8Array(image.data.buffer), { headers: { "Content-Type": "image/webp", "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff", "Content-Disposition": 'inline; filename="portfolio-image.webp"' } });
  } catch { return new Response("Image temporarily unavailable.", { status: 503, headers: { "Cache-Control": "no-store" } }); }
}
