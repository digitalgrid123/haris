import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { input, password as passwordPrompt } from "@inquirer/prompts";
import { hash } from "bcryptjs";
import { resolve } from "node:path";
import nextEnv from "@next/env";
import { MongoClient } from "mongodb";

nextEnv.loadEnvConfig(process.cwd(), true);
const reset = process.argv.includes("--reset");
const filename = resolve(process.cwd(), ".env.local");
const existing = existsSync(filename) ? readFileSync(filename, "utf8") : "";
if ((process.env.ADMIN_PASSWORD_HASH || /^ADMIN_PASSWORD_HASH=\S+/m.test(existing)) && !reset) {
  console.error("Admin credentials already exist. To choose new credentials, run: npm run admin:reset");
  process.exitCode = 1;
} else {
  try {
    const username = (await input({
      message: "Admin username:",
      default: process.env.ADMIN_USERNAME?.trim() || "admin",
      validate: (value) => /^[a-zA-Z0-9_.-]{1,100}$/.test(value.trim()) || "Use 1-100 letters, numbers, periods, underscores, or hyphens.",
    })).trim();
    const password = await passwordPrompt({
      message: "Choose your password:",
      mask: "*",
      validate: (value) => value.length < 8 ? "Use at least 8 characters." : Buffer.byteLength(value, "utf8") > 72 ? "Use at most 72 UTF-8 bytes (bcrypt limit)." : true,
    });
    await passwordPrompt({
      message: "Confirm your password:",
      mask: "*",
      validate: (value) => value === password || "Passwords do not match. Try again.",
    });
    let content = existing;
    const passwordHash = await hash(password, 12);
    const values = { ADMIN_USERNAME: username, ADMIN_PASSWORD_HASH: passwordHash.replaceAll("$", "\\$") };
    for (const [name, value] of Object.entries(values)) {
      const pattern = new RegExp(`^${name}=.*$`, "m");
      content = pattern.test(content) ? content.replace(pattern, () => `${name}=${value}`) : `${content.trimEnd()}\n${name}=${value}\n`;
    }
    writeFileSync(filename, content.trimStart(), { mode: 0o600 });
    // The login in the database is the one that is used, on this computer and on the live site.
    let database = "The database was not updated, because MONGODB_URI is not set.";
    if (process.env.MONGODB_URI?.trim()) {
      const client = new MongoClient(process.env.MONGODB_URI.trim(), { serverSelectionTimeoutMS: 8000 });
      try {
        await client.db(process.env.MONGODB_DB?.trim() || "haris_portfolio").collection("admin_credentials").updateOne({ _id: "owner" }, { $set: { username, passwordHash, updatedAt: new Date() } }, { upsert: true });
        database = "Saved to the database: use it here and on the live site.";
      } catch { database = "The database could not be reached, so the old password still applies. Run this again."; }
      finally { await client.close().catch(() => undefined); }
    }
    process.stdout.write(`\n${database}\nAdmin username and bcrypt password hash saved to .env.local.\nUsername: ${username}\nYour password was not printed or saved as plain text.\nRestart the app, then open /admin.\n`);
  } catch (error) {
    if (error?.name === "ExitPromptError" || error?.name === "AbortPromptError") {
      console.error("Admin setup cancelled. No credentials were changed.");
    } else {
      console.error("Admin setup failed. Check that this terminal is interactive and .env.local is writable.");
    }
    process.exitCode = 1;
  }
}
