import test from "node:test";
import assert from "node:assert/strict";
import { validateContact } from "../src/server/services/contact-validation.ts";

const input = { name: " Haris ", email: " Haris@Example.com ", message: " A question about a new portfolio project. " };

test("normalizes contact fields and discards unrelated properties", () => {
  assert.deepEqual(validateContact({ ...input, status: "approved", createdAt: "fake" }), {
    ok: true,
    value: { name: "Haris", email: "haris@example.com", message: "A question about a new portfolio project.", website: "" },
  });
});

test("rejects non-object input and database operator objects", () => {
  for (const value of [null, [], "hello", { ...input, email: { $ne: null } }, { ...input, name: 123 }]) assert.equal(validateContact(value).ok, false);
});

test("rejects missing, invalid and oversized email addresses", () => {
  for (const email of ["", "user", "a@b", "a b@example.com", "a\n@example.com", "x".repeat(255) + "@example.com"]) assert.equal(validateContact({ ...input, email }).ok, false);
});

test("rejects empty names, control characters and oversized names", () => {
  for (const name of [" ", "a\nb", "a".repeat(101)]) assert.equal(validateContact({ ...input, name }).ok, false);
});

test("enforces message bounds and preserves multiline Unicode text", () => {
  for (const message of [" ", "short", "x".repeat(5001), "a\0new message"]) assert.equal(validateContact({ ...input, message }).ok, false);
  const result = validateContact({ ...input, message: "Hello!\nLet's build something together. 🌿" });
  assert.equal(result.ok, true);
  assert.ok(result.value.message.includes("\n"));
});

test("keeps the honeypot available for the endpoint to reject", () => {
  const result = validateContact({ ...input, website: "spam.example" });
  assert.equal(result.ok, true);
  assert.equal(result.value.website, "spam.example");
  assert.equal(validateContact({ ...input, website: {} }).ok, false);
});
