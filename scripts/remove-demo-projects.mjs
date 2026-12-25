import nextEnv from "@next/env";
import { MongoClient } from "mongodb";
import { removeDemoProjects } from "../src/config/demo-project-cleanup.ts";

nextEnv.loadEnvConfig(process.cwd(), true);
if (!process.env.MONGODB_URI?.trim()) {
  console.log("No database configured; demo projects were removed from local defaults.");
} else {
  const client = new MongoClient(process.env.MONGODB_URI.trim(), { serverSelectionTimeoutMS: 5000 });
  try {
    const collection = client.db(process.env.MONGODB_DB?.trim() || "haris_portfolio").collection("site_content");
    const documents = await collection.find({ _id: { $in: ["homepage", "shared", "page:projects", "page:work", "page:resume"] } }).toArray();
    let changed = 0;
    for (const document of documents) {
      const content = removeDemoProjects(document.content);
      const draftContent = document.draft ? removeDemoProjects(document.draft.content) : undefined;
      if (JSON.stringify(content) === JSON.stringify(document.content) && JSON.stringify(draftContent) === JSON.stringify(document.draft?.content)) continue;
      const result = await collection.updateOne({ _id: document._id, revision: document.revision }, {
        $set: { content, ...(document.draft ? { "draft.content": draftContent } : {}), updatedAt: new Date() },
        $inc: { revision: 1 },
      });
      if (!result.matchedCount) throw Error("Content changed during cleanup. Run cleanup again.");
      changed++;
    }
    console.log(`Removed demo projects and their selections from ${changed} saved documents, including drafts. Custom projects were preserved.`);
  } finally {
    await client.close();
  }
}
