import assert from "node:assert/strict";
import test from "node:test";
import { withCurrentYear } from "../src/config/year.ts";

test("moves the last year forward and leaves other text alone", () => {
  assert.equal(withCurrentYear("© 2026 Haris. All rights reserved.", 2028), "© 2028 Haris. All rights reserved.");
  assert.equal(withCurrentYear("2023–2026", 2028), "2023–2028");
  assert.equal(withCurrentYear("2030", 2028), "2030");
  assert.equal(withCurrentYear("Haris", 2028), "Haris");
});
