import test from "node:test";
import assert from "node:assert/strict";
import { pageDefaults, newProjectInitial, validatePageContent, isPageKey } from "../src/config/page-cms.ts";
import { projectSlug } from "../src/config/project-slugs.ts";
const sampleProjects = { items: [structuredClone(newProjectInitial)] };

test("accepts every existing page without changing the content", () => {
  for (const [key, content] of Object.entries(pageDefaults)) {
    const result = validatePageContent(key, content);
    assert.equal(result.ok, true, `${key}: ${JSON.stringify(result.errors)}`);
  }
  assert.equal(isPageKey("unknown"), false);
});
test("rejects malformed content, unsafe images and arbitrary iframe URLs", () => {
  for (const input of [null, [], { ...pageDefaults.about, title: { $ne: null } }, { ...pageDefaults.about, title: " " }, { ...pageDefaults.about, portrait: "https://external.test/a.png" }, { ...pageDefaults.about, spotify: "https://untrusted.test/embed" }, { ...pageDefaults.about, interests: [{ $ne: null }] }]) assert.equal(validatePageContent("about", input).ok, false);
});
test("accepts empty projects and validates gallery image items", () => {
  assert.equal(validatePageContent("projects", { items: [] }).ok, true);
  assert.equal(validatePageContent("photos", { ...pageDefaults.photos, items: [{ ...pageDefaults.photos.items[0], src: "" }] }).ok, false);
  assert.equal(validatePageContent("photos", { ...pageDefaults.photos, items: [] }).ok, true);
});

test("adds projects while preserving original URLs and rejecting collisions", () => {
  const content = structuredClone(sampleProjects);
  const project = { ...structuredClone(newProjectInitial), id: "my-new-project", name: "My new project" };
  content.items.push(project);
  assert.equal(validatePageContent("projects", content).ok, true);
  assert.equal(projectSlug(project.id), "my-new-project");
  assert.equal(projectSlug("orbit"), "orbit-productivity-dashboard");
  for (const id of ["new-project", "../unsafe", "Invalid ID", "a".repeat(41)]) {
    content.items[1].id = id;
    assert.equal(validatePageContent("projects", content).ok, false, id);
  }
  content.items[1].id = "my-new-project";
  content.items[1].kind = "unsupported";
  assert.equal(validatePageContent("projects", content).ok, false);
});

test("published custom projects can be selected for work and linked in resume", () => {
  const ids = [...pageDefaults.projects.items.map(item => item.id), "my-project"];
  assert.equal(validatePageContent("work", { ...pageDefaults.work, featuredProjects: "my-project" }, ids).ok, true);
  assert.equal(validatePageContent("work", { ...pageDefaults.work, featuredProjects: "missing" }, ids).ok, false);
  const resume = structuredClone(pageDefaults.resume);
  resume.sections[0].entries[0].projectId = "my-project";
  assert.equal(validatePageContent("resume", resume, ids).ok, true);
});
test("discards extra fields and validates nested resume entries", () => {
  const result = validatePageContent("about", { ...pageDefaults.about, injected: "ignored" });
  assert.equal(result.ok, true);
  assert.equal("injected" in result.value, false);
  const content = structuredClone(pageDefaults.resume);
  content.sections[0].entries[0].description = "x".repeat(2001);
  assert.equal(validatePageContent("resume", content).ok, false);
});

test("work selections preserve display order and allow an empty list", () => {
  for (const featuredProjects of ["studio,orbit", "orbit", ""]) {
    const result = validatePageContent("work", { ...pageDefaults.work, featuredProjects }, ["studio", "orbit"]);
    assert.equal(result.ok, true);
    assert.equal(result.value.featuredProjects, featuredProjects);
  }
  for (const featuredProjects of ["unknown", "orbit,orbit", ["orbit"], null]) assert.equal(validatePageContent("work", { ...pageDefaults.work, featuredProjects }).ok, false);
});

test("visibility is validated independently of search engine indexing", () => {
  const projects = structuredClone(sampleProjects);
  projects.items[0].enabled = false;
  const saved = validatePageContent("projects", projects);
  assert.equal(saved.ok, true);
  assert.equal(saved.value.items[0].enabled, false);
  assert.equal(saved.value.items[0].seo.index, true);
  projects.items[0].enabled = "false";
  assert.equal(validatePageContent("projects", projects).ok, false);
  delete projects.items[0].enabled;
  assert.equal(validatePageContent("projects", projects).value.items[0].enabled, true);
});
test("resume migrates old entries and validates linked project IDs", () => {
  const resume = structuredClone(pageDefaults.resume);
  delete resume.sections[0].entries[0].enabled;
  delete resume.sections[0].entries[0].projectId;
  const saved = validatePageContent("resume", resume);
  assert.equal(saved.ok, true);
  assert.equal(saved.value.sections[0].entries[0].enabled, true);
  assert.equal(saved.value.sections[0].entries[0].projectId, "");
  resume.sections[0].entries[0].projectId = "unknown";
  assert.equal(validatePageContent("resume", resume).ok, false);
});
