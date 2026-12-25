import "server-only";
import { createHash } from "node:crypto";
import { getDatabase } from "@/server/db/mongodb";
import type { ContactInput } from "./contact-validation";

type RateEntry = { _id: string; count: number; expiresAt: Date };
let indexReady: Promise<string> | undefined;

export async function saveContact(input: ContactInput) {
  const db = await getDatabase();
  const limits = db.collection<RateEntry>("contact_rate_limits");
  if (!indexReady) {
    indexReady = limits.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }).catch((error: unknown) => {
      indexReady = undefined;
      throw error;
    });
  }
  await indexReady;
  const hour = Math.floor(Date.now() / 3600000);
  const key = createHash("sha256").update(`${input.email}:${hour}`).digest("hex");
  const limit = await limits.findOneAndUpdate(
    { _id: key },
    { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date((hour + 2) * 3600000) } },
    { upsert: true, returnDocument: "after" },
  );
  if (!limit || limit.count > 3) return { saved: false as const };
  const message = await db.collection("contact_messages").insertOne({
    name: input.name,
    email: input.email,
    message: input.message,
    status: "unread",
    createdAt: new Date(),
  });
  return { saved: true as const, id: message.insertedId.toHexString() };
}
