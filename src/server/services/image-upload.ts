import sharp from "sharp";

export const maxImageBytes = 4 * 1024 * 1024;

export async function prepareImage(bytes: Uint8Array) {
  if (!bytes.byteLength || bytes.byteLength > maxImageBytes) throw new Error("Choose an image smaller than 4 MB.");
  const image = sharp(bytes, { limitInputPixels: 20000000, animated: false, failOn: "warning" });
  const metadata = await image.metadata();
  if (!metadata.format || !["jpeg", "png", "webp", "avif"].includes(metadata.format) || !metadata.width || !metadata.height || (metadata.pages || 1) > 1) throw new Error("Choose a static JPEG, PNG, WebP, or AVIF image.");
  const result = await image.rotate().resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true }).webp({ quality: 85 }).toBuffer({ resolveWithObject: true });
  if (result.data.byteLength > 2 * 1024 * 1024) throw new Error("The optimized image is too large. Choose a smaller image.");
  return { data: result.data, width: result.info.width, height: result.info.height };
}

/** Recognises the audio and video formats browsers can play, from the first bytes of the file. */
export function sniffMedia(bytes: Uint8Array): { contentType: string; extension: "mp3" | "m4a" | "wav" | "ogg" | "mp4" | "webm" } | null {
  if (bytes.byteLength < 12 || bytes.byteLength > maxImageBytes) return null;
  const ascii = (from: number, to: number) => String.fromCharCode(...bytes.subarray(from, to));
  if (ascii(0, 3) === "ID3" || (bytes[0] === 0xff && (bytes[1] & 0xe6) === 0xe2)) return { contentType: "audio/mpeg", extension: "mp3" };
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WAVE") return { contentType: "audio/wav", extension: "wav" };
  if (ascii(0, 4) === "OggS") return { contentType: "audio/ogg", extension: "ogg" };
  if (bytes[0] === 0x1a && bytes[1] === 0x45 && bytes[2] === 0xdf && bytes[3] === 0xa3) return { contentType: "video/webm", extension: "webm" };
  if (ascii(4, 8) === "ftyp") {
    const brand = ascii(8, 12);
    if (/^M4A/.test(brand)) return { contentType: "audio/mp4", extension: "m4a" };
    if (/^(isom|iso[2-9]|mp4|avc1|M4V|dash|MSNV)/.test(brand)) return { contentType: "video/mp4", extension: "mp4" };
  }
  return null;
}
