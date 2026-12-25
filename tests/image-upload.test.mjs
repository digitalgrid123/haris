import test from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import { prepareImage, maxImageBytes } from "../src/server/services/image-upload.ts";

test("converts a real image into a bounded WebP with known dimensions", async () => {
  const png = await sharp({ create: { width: 32, height: 24, channels: 3, background: "#465dd4" } }).png().toBuffer();
  const image = await prepareImage(png);
  const metadata = await sharp(image.data).metadata();
  assert.equal(metadata.format, "webp");
  assert.equal(image.width, 32);
  assert.equal(image.height, 24);
  assert.equal(metadata.exif, undefined);
});

test("rejects empty, oversized, disguised, and vector files", async () => {
  for (const bytes of [new Uint8Array(), new Uint8Array(maxImageBytes + 1), Buffer.from("not an image"), Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><rect width="10" height="10"/></svg>')]) await assert.rejects(prepareImage(bytes));
});
