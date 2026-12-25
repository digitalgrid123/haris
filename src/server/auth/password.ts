import { createHash, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { compare } from "bcryptjs";

const derive = promisify(scrypt);

export function validPasswordHash(value: string) {
  return /^scrypt:[a-f0-9]{32}:[a-f0-9]{128}$/.test(value) || /^\$2[aby]\$(0[4-9]|1[0-4])\$[./A-Za-z0-9]{53}$/.test(value);
}

export async function verifyPassword(password: string, stored: string) {
  if (!validPasswordHash(stored) || password.length > 1024) return false;
  if (stored.startsWith("$2")) {
    if (Buffer.byteLength(password, "utf8") > 72) return false;
    return compare(password, stored);
  }
  const [, salt, key] = stored.split(":");
  const derived = await derive(password, salt, 64) as Buffer;
  return timingSafeEqual(derived, Buffer.from(key, "hex"));
}

export function equalText(first: string, second: string) {
  return timingSafeEqual(createHash("sha256").update(first).digest(), createHash("sha256").update(second).digest());
}
