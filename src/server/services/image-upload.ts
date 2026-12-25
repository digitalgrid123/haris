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
