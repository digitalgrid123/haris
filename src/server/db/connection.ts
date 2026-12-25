// Shared MongoDB connection. Kept free of "server-only" so the request proxy can use it too;
// application code should import from ./mongodb instead.
import { MongoClient } from "mongodb";

const cache = globalThis as typeof globalThis & { portfolioMongo?: Promise<MongoClient> };

export function isDatabaseConfigured() {
  return Boolean(process.env.MONGODB_URI?.trim());
}

export async function getDatabase() {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) throw new Error("Database is not configured");
  if (!cache.portfolioMongo) {
    const client = new MongoClient(uri, {
      maxPoolSize: 5,
      minPoolSize: 0,
      maxIdleTimeMS: 60000,
      serverSelectionTimeoutMS: 5000,
      waitQueueTimeoutMS: 5000,
    });
    cache.portfolioMongo = client.connect().catch(async (error: unknown) => {
      cache.portfolioMongo = undefined;
      await client.close().catch(() => undefined);
      throw error;
    });
  }
  return (await cache.portfolioMongo).db(process.env.MONGODB_DB?.trim() || "haris_portfolio");
}
