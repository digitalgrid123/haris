import test from "node:test";
import assert from "node:assert/strict";
import { notifyNewContact } from "../src/server/services/contact-notification.ts";

test("contact email alerts are optional, private, and fail safely", async (t) => {
  const previous = Object.fromEntries(["RESEND_API_KEY", "CONTACT_NOTIFICATION_EMAIL", "CONTACT_NOTIFICATION_FROM"].map(key => [key, process.env[key]]));
  t.after(() => {
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });
  const requests = [];
  const fetchMock = t.mock.method(globalThis, "fetch", async (url, options) => {
    requests.push({ url, options });
    return Response.json({ id: "test-email" });
  });
  t.mock.method(console, "error", () => {});
  delete process.env.RESEND_API_KEY;
  delete process.env.CONTACT_NOTIFICATION_EMAIL;
  delete process.env.CONTACT_NOTIFICATION_FROM;
  assert.equal(await notifyNewContact("test-id"), false);
  assert.equal(requests.length, 0);
  process.env.RESEND_API_KEY = "test-only-key";
  process.env.CONTACT_NOTIFICATION_EMAIL = "owner@example.test";
  assert.equal(await notifyNewContact("test-id", "https://portfolio.example/admin"), true);
  const { url, options } = requests[0];
  assert.equal(url, "https://api.resend.com/emails");
  assert.equal(options.headers["Idempotency-Key"], "contact-notification-test-id");
  assert.deepEqual(JSON.parse(options.body), {
    from: "Portfolio <onboarding@resend.dev>",
    to: ["owner@example.test"],
    subject: "New inquiry on your portfolio",
    text: "You have a new portfolio inquiry.\n\nThe message has been saved in your private inbox.\n\nRead it here: https://portfolio.example/admin",
  });
  fetchMock.mock.mockImplementation(async () => new Response(null, { status: 429 }));
  assert.equal(await notifyNewContact("test-id"), false);
  fetchMock.mock.mockImplementation(async () => { throw new DOMException("Timed out", "TimeoutError"); });
  assert.equal(await notifyNewContact("test-id"), false);
  process.env.CONTACT_NOTIFICATION_EMAIL = "owner@example.test,other@example.test";
  assert.equal(await notifyNewContact("test-id"), false);
});
