import assert from "node:assert/strict";
import test from "node:test";
import { emptyPost, readingMinutes, slugify, validSlug, validateBlogPost, wordCount } from "../src/config/blog.ts";
import { sniffMedia } from "../src/server/services/image-upload.ts";

const complete = { ...emptyPost, title: "A title", description: "A description", body: "Hello" };

test("addresses are readable and safe", () => {
  assert.equal(slugify("  Crème brûlée & Next.js!  "), "creme-brulee-next-js");
  for (const slug of ["a-post", "2027"]) assert.ok(validSlug(slug));
  for (const slug of ["", "New", "new", "rss", "a--b", "-a", "../x", "a".repeat(81), null]) assert.ok(!validSlug(slug));
});

test("drafts need a title, publishing needs the rest", () => {
  assert.ok(validateBlogPost({ title: "Idea" }, false).ok);
  assert.deepEqual(Object.keys(validateBlogPost({ title: "Idea" }).errors), ["description", "body"]);
  assert.ok(!validateBlogPost({}, false).ok);
  assert.ok(validateBlogPost(complete).ok);
});

test("rejects unsafe covers and unfinished questions", () => {
  for (const cover of ["https://evil.test/a.png", "//evil.test/a.png", "javascript:alert(1)"]) assert.ok(validateBlogPost({ ...complete, cover, coverAlt: "x" }).errors.cover);
  assert.ok(validateBlogPost({ ...complete, cover: "/media/a" }).errors.coverAlt);
  assert.ok(validateBlogPost({ ...complete, faqs: [{ question: "Why?", answer: "" }] }).errors.faqs);
  assert.deepEqual(validateBlogPost({ ...complete, tags: ["AI", " ai ", ""] }).value.tags, ["AI"]);
});

test("reading time ignores code when counting words", () => {
  assert.equal(wordCount("One two.\n\n```js\nconst a = 1;\n```\n\nThree"), 3);
  assert.equal(readingMinutes("short"), 1);
});

test("recognises audio and video by content", () => {
  const file = (text, length = 32) => Uint8Array.from(text.padEnd(length, "\0"), (character) => character.charCodeAt(0));
  assert.equal(sniffMedia(file("ID3")).extension, "mp3");
  assert.equal(sniffMedia(file("RIFF\0\0\0\0WAVE")).extension, "wav");
  assert.equal(sniffMedia(file("\0\0\0\x20ftypisom")).extension, "mp4");
  assert.equal(sniffMedia(file("\0\0\0\x20ftypM4A ")).extension, "m4a");
  for (const other of ["\0\0\0\x20ftypavif", "<html><script>", "\xff\xd8\xff\xe0", "short"]) assert.equal(sniffMedia(file(other)), null);
});
