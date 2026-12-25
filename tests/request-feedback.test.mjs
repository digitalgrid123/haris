import test from "node:test";
import assert from "node:assert/strict";
import { responseMessage, connectionMessage } from "../src/components/ui/request-feedback.ts";

test("uses API messages and safely handles malformed or empty responses", async () => {
  assert.equal(await responseMessage(Response.json({ message: "Incorrect username or password." }), "Fallback"), "Incorrect username or password.");
  for (const response of [new Response("<html>Unavailable</html>"), new Response(null, { status: 204 }), Response.json(null), Response.json({ message: 123 }), Response.json({ message: " " })]) {
    assert.equal(await responseMessage(response, "Please try again."), "Please try again.");
  }
});

test("distinguishes request timeouts from connection errors", () => {
  assert.match(connectionMessage(new DOMException("Timed out", "TimeoutError"), "Sign-in"), /took too long/);
  assert.match(connectionMessage(new TypeError("Failed to fetch"), "Sign-in"), /Check your connection/);
});
