import test from "node:test";
import assert from "node:assert/strict";
import { removeDemoProjects } from "../src/config/demo-project-cleanup.ts";
import { pageDefaults } from "../src/config/page-defaults.ts";
import { defaultHomeContent } from "../src/config/home-content.ts";

test("removes demo projects and selections while preserving real projects", () => {
  const input = { items: [{ id: "orbit" }, { id: "my-real-project" }], featuredProjects: "orbit,my-real-project,studio", sections: [{ entries: [{ projectId: "studio" }, { projectId: "my-real-project" }, { projectId: "", title: "Experience" }] }] };
  const output = removeDemoProjects(input);
  assert.deepEqual(output.items, [{ id: "my-real-project" }]);
  assert.equal(output.featuredProjects, "my-real-project");
  assert.equal(output.sections[0].entries.length, 2);
  assert.equal(input.items.length, 2);
  assert.deepEqual(removeDemoProjects(output), output);
});

test("default content contains no projects or demo selections", () => {
  assert.deepEqual(pageDefaults.projects.items, []);
  assert.equal(pageDefaults.work.featuredProjects, "");
  assert.equal(defaultHomeContent.featuredProjects, "");
  assert.equal(pageDefaults.resume.sections.flatMap(section => section.entries).some(entry => entry.projectId), false);
});
