import test from "node:test";
import assert from "node:assert/strict";
import { defaultHomeContent, normalizeKeywords, selectContentScope, validateHomeContent } from "../src/config/home-content.ts";
import { homeMetadata } from "../src/server/services/home-seo.ts";

const origin = "https://portfolio.example";

test("normalizes legacy keywords into arrays and bounds tag input", () => {
  assert.deepEqual(normalizeKeywords("Haris, web developer, HARIS"), { ok: true, value: ["Haris", "web developer"] });
  assert.deepEqual(normalizeKeywords([" Haris ", "Haris", "Web   developer"]), { ok: true, value: ["Haris", "Web developer"] });
  for (const value of [null, [123], [{ $ne: null }], ["x".repeat(61)], Array.from({ length: 21 }, (_, i) => `keyword ${i}`)]) assert.equal(normalizeKeywords(value).ok, false);
  const legacy = validateHomeContent({ ...defaultHomeContent, seoKeywords: "Haris, portfolio" }, origin);
  assert.equal(legacy.ok, true);
  assert.deepEqual(legacy.value.seoKeywords, ["Haris", "portfolio"]);
});

test("separates shared fields from homepage fields", () => {
  const homepage = selectContentScope(defaultHomeContent, "homepage");
  const shared = selectContentScope(defaultHomeContent, "shared");
  assert.equal("footerText" in homepage, false);
  assert.equal("contactTitle" in homepage, false);
  assert.equal("seoKeywords" in shared, false);
  assert.equal("role" in shared, false);
  assert.equal(shared.footerText, defaultHomeContent.footerText);
  assert.deepEqual(homepage.seoKeywords, defaultHomeContent.seoKeywords);
});

test("accepts existing homepage content and normalizes allowlisted fields", () => {
  const result = validateHomeContent({ ...defaultHomeContent, name: "  Haris  ", featuredProjects: "studio, orbit", unexpected: { $set: true } }, origin, ["studio", "orbit"]);
  assert.equal(result.ok, true);
  assert.equal(result.value.name, "Haris");
  assert.equal(result.value.featuredProjects, "studio,orbit");
  assert.equal("unexpected" in result.value, false);
});

test("rejects malformed documents, required fields, operators, and oversized text", () => {
  for (const input of [null, [], "text", { ...defaultHomeContent, role: { $ne: null } }, { ...defaultHomeContent, role: " " }, { ...defaultHomeContent, role: "a".repeat(91) }, { ...defaultHomeContent, role: "a\nb" }, { ...defaultHomeContent, coverYear: "year" }, { ...defaultHomeContent, seoIndex: "true" }]) {
    assert.equal(validateHomeContent(input, origin).ok, false);
  }
});

test("rejects invalid project selection, canonical URLs, and unsafe image URLs", () => {
  for (const featuredProjects of ["unknown", "orbit,orbit", "orbit,studio,unknown"]) assert.equal(validateHomeContent({ ...defaultHomeContent, featuredProjects }, origin).ok, false);
  for (const seoCanonical of ["javascript:alert(1)", "https://another.example/", `${origin}/work`, `${origin}/?a=b`, `${origin}/#x`]) assert.equal(validateHomeContent({ ...defaultHomeContent, seoCanonical }, origin).ok, false);
  for (const seoImage of ["javascript:alert(1)", "data:image/svg+xml,test", "//untrusted.example/image.png", "/\\untrusted.example/a.png", "relative.png", "http://external.example/a.png"]) assert.equal(validateHomeContent({ ...defaultHomeContent, seoImage }, origin).ok, false);
  for (const seoImage of ["", "/images/photo.webp", "https://cdn.example/share.png"]) assert.equal(validateHomeContent({ ...defaultHomeContent, seoImage }, origin).ok, true);
});

test("generates consistent metadata and respects indexing settings", () => {
  const metadata = homeMetadata(defaultHomeContent, origin, true);
  assert.deepEqual(metadata.title, { absolute: defaultHomeContent.seoTitle });
  assert.equal(metadata.alternates.canonical, `${origin}/`);
  assert.equal(metadata.openGraph.title, defaultHomeContent.seoTitle);
  assert.equal(metadata.openGraph.images[0].url, `${origin}${defaultHomeContent.seoImage}`);
  assert.equal(metadata.twitter.card, "summary_large_image");
  assert.deepEqual(homeMetadata(defaultHomeContent, origin, false).robots, { index: false, follow: false });
  assert.deepEqual(homeMetadata({ ...defaultHomeContent, seoIndex: false, seoFollow: false }, origin, true).robots, { index: false, follow: false });
  assert.equal(homeMetadata({ ...defaultHomeContent, seoImage: "" }, origin, true).twitter.card, "summary");
});

test("allows cleared portraits and validates shared footer links", () => {
  assert.equal(validateHomeContent({ ...defaultHomeContent, portraitMonochrome: "", portraitColor: "", footerX: "https://x.com/test", footerLinkedIn: "https://www.linkedin.com/in/test" }, origin).ok, true);
  for (const footerX of ["javascript:alert(1)", "https://example.com/x", "http://x.com/test"]) assert.equal(validateHomeContent({ ...defaultHomeContent, footerX }, origin).ok, false);
  assert.equal(validateHomeContent({ ...defaultHomeContent, portraitMonochrome: "https://external.example/test.jpg" }, origin).ok, false);
});

test("homepage accepts published custom projects and rejects missing references", () => {
  const ids = ["orbit", "my-project"];
  assert.equal(validateHomeContent({ ...defaultHomeContent, featuredProjects: "my-project" }, origin, ids).ok, true);
  assert.equal(validateHomeContent({ ...defaultHomeContent, featuredProjects: "missing" }, origin, ids).ok, false);
});

test("allows removing every selected homepage project", () => {
  assert.equal(validateHomeContent({ ...defaultHomeContent, featuredProjects: "" }, origin).ok, true);
});
