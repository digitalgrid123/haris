import test from "node:test";
import assert from "node:assert/strict";
import { scryptSync } from "node:crypto";
import { hashSync } from "bcryptjs";
import { equalText, validPasswordHash, verifyPassword } from "../src/server/auth/password.ts";

const salt = "0123456789abcdef0123456789abcdef";
const password = "an-example-test-password-123";
const hash = `scrypt:${salt}:${scryptSync(password, salt, 64).toString("hex")}`;

test("verifies bcrypt passwords and rejects truncation collisions", async () => {
  const stored = hashSync(password, 4);
  assert.equal(validPasswordHash(stored), true);
  assert.equal(await verifyPassword(password, stored), true);
  assert.equal(await verifyPassword("incorrect-password", stored), false);
  const boundary = "é".repeat(36);
  const boundaryHash = hashSync(boundary, 4);
  assert.equal(await verifyPassword(boundary, boundaryHash), true);
  assert.equal(await verifyPassword(`${boundary}x`, boundaryHash), false);
  assert.equal(validPasswordHash(stored.replace("$04$", "$31$")), false);
});

test("verifies a scrypt password without accepting a wrong password", async () => {
  assert.equal(await verifyPassword(password, hash), true);
  assert.equal(await verifyPassword("incorrect-password", hash), false);
});

test("rejects malformed password hashes and overlong passwords", async () => {
  for (const malformed of ["", "plaintext", "scrypt:salt:key", `scrypt:${salt}:${"g".repeat(128)}`]) {
    assert.equal(validPasswordHash(malformed), false);
    assert.equal(await verifyPassword(password, malformed), false);
  }
  assert.equal(await verifyPassword("a".repeat(1025), hash), false);
});

test("compares text even when lengths differ", () => {
  assert.equal(equalText("admin", "admin"), true);
  assert.equal(equalText("admin", "administrator"), false);
  assert.equal(equalText("Admin", "admin"), false);
});
