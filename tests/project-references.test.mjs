import test from "node:test";
import assert from "node:assert/strict";
import { referencesProject } from "../src/config/project-references.ts";

test("detects homepage, work, and nested resume project selections", () => {
  const removed = new Set(["my-project"]);
  assert.equal(referencesProject({ featuredProjects: "orbit, my-project" }, removed), true);
  assert.equal(referencesProject({ sections: [{ entries: [{ projectId: "my-project", enabled: false }] }] }, removed), true);
  assert.equal(referencesProject({ featuredProjects: "my-project-2", description: "my-project" }, removed), false);
  assert.equal(referencesProject(null, removed), false);
});
