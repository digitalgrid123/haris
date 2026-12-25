// Seeds portfolio projects from seed/projects/<id>/project.json.
//
// Each project folder holds a project.json (same fields as the admin "Project pages" editor)
// and its source images. Images are converted to WebP into public/images/projects/<id>/
// and the project is inserted, or replaced by id, in the "page:projects" document.
//
// Image entries in project.json:
// Optional "logo": "assets/logo.png" (png/jpg/svg) is converted to logo.webp and shown on the project card.
//   { "file": "assets/home.png", "alt": "...", "caption": "..." }                  local file (png/jpg/webp/avif)
//   { "url": "https://.../shot.jpg", "alt": "...", "caption": "..." }              remote image
//   { "capture": "https://site.com", "text": "Section heading" | "at": 0.5 | "scroll": 900, "alt": "...", "caption": "..." }  screenshot via Chrome (2x, 1440x900; optional "device": "mobile")
//
// Usage:
//   npm run seed:projects                     convert assets + upsert all projects
//   npm run seed:projects -- --only=heylie    only some projects (comma-separated)
//   npm run seed:projects -- --feature        also show them on the Work page (featuredProjects)
//   npm run seed:projects -- --dry-run        convert + validate, but do not write to the database
//   npm run seed:projects -- --assets-only    only convert images
//   npm run seed:projects -- --reuse-assets   keep already-captured screenshots (skip Chrome)
//   npm run seed:projects -- --site-only      only apply seed/site.json (footer links)
//
// seed/site.json { "footer": { "footerLinkedIn", "footerGitHub", "footerX" } } sets the footer social links
// (skipped when --only is used).
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync, } from "node:fs";
import { basename, extname, join, resolve } from "node:path";
import sharp from "sharp";
import nextEnv from "@next/env";
import { MongoClient } from "mongodb";
import { validatePageContent, pageDefaults } from "../src/config/page-cms.ts";
import { defaultHomeContent, validateHomeContent } from "../src/config/home-content.ts";

nextEnv.loadEnvConfig(process.cwd(), true);
const args = process.argv.slice(2);
const flag = (name) => args.includes(`--${name}`);
const only = args.find((a) => a.startsWith("--only="))?.slice(7).split(",").filter(Boolean);
const dryRun = flag("dry-run");
const assetsOnly = flag("assets-only");
const feature = flag("feature");
const siteOnly = flag("site-only");

const root = resolve(process.cwd(), "seed/projects");
const publicDir = resolve(process.cwd(), "public");
import { captureMany } from "./lib/capture.mjs";

async function loadSource(image, folder) {
  if (image.file) return readFileSync(resolve(folder, image.file));
  if (image.url) {
    const res = await fetch(image.url);
    if (!res.ok) throw Error(`Download failed (${res.status}): ${image.url}`);
    return Buffer.from(await res.arrayBuffer());
  }
  if (image.capture) { const [shot] = await captureMany(image.capture, [{ scroll: image.scroll, at: image.at, text: image.text, offset: image.offset }], { device: image.device, width: image.width, height: image.height, waitMs: image.waitMs || 10000 }); return shot; }
  throw Error("Each image needs a file, url or capture.");
}

async function toWebp(bytes, outFile) {
  const result = await sharp(bytes, { limitInputPixels: 80000000, animated: false })
    .rotate().resize({ width: 2400, height: 6000, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 82 }).toBuffer({ resolveWithObject: true });
  writeFileSync(outFile, result.data);
  return result.info;
}

const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "image";

const folders = existsSync(root) ? readdirSync(root, { withFileTypes: true }).filter((d) => d.isDirectory() && existsSync(join(root, d.name, "project.json"))).map((d) => d.name) : [];
const selected = only ? folders.filter((f) => only.includes(f)) : folders;
if (!selected.length && !siteOnly) { console.error(`No projects found in ${root}${only ? ` matching ${only}` : ""}.`); process.exit(1); }

const projects = [];
for (const folderName of siteOnly ? [] : selected) {
  const folder = join(root, folderName);
  const raw = JSON.parse(readFileSync(join(folder, "project.json"), "utf8"));
  const id = raw.id || folderName;
  const outDir = join(publicDir, "images/projects", id);
  mkdirSync(outDir, { recursive: true });
  const images = [];
  for (const [index, image] of (raw.images || []).entries()) {
    const name = image.name || (image.file ? basename(image.file, extname(image.file)) : `${index + 1}-${slugify(image.caption || "image")}`);
    const out = join(outDir, `${slugify(name)}.webp`);
    const info = image.capture && flag("reuse-assets") && existsSync(out) ? { ...(await sharp(out).metadata()), size: readFileSync(out).byteLength } : await toWebp(await loadSource(image, folder), out);
    const src = `/images/projects/${id}/${basename(out)}`;
    console.log(`  ${id}: ${src} (${info.width}x${info.height}, ${Math.round(info.size / 1024)} KB)`);
    images.push({ src, alt: image.alt || raw.name, caption: image.caption || "" });
  }
  let logo = "";
  if (raw.logo) {
    const out = join(outDir, "logo.webp");
    // Make the cropped header background transparent: pixels close to the corner colour become clear.
    const { data, info } = await sharp(readFileSync(resolve(folder, raw.logo)), { density: 300 }).resize({ height: 160, withoutEnlargement: true }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const [br, bg, bb, ba] = data.subarray(0, 4);
    if (ba > 0 && raw.logoKeepBackground !== true) for (let i = 0; i < data.length; i += 4) {
      const d = Math.max(Math.abs(data[i] - br), Math.abs(data[i + 1] - bg), Math.abs(data[i + 2] - bb));
      if (d < 18) data[i + 3] = 0; else if (d < 48) data[i + 3] = Math.min(data[i + 3], Math.round(((d - 18) / 30) * 255));
    }
    await sharp(data, { raw: info }).trim({ threshold: 1 }).webp({ quality: 92, alphaQuality: 100 }).toFile(out);
    logo = `/images/projects/${id}/logo.webp`;
    console.log(`  ${id}: ${logo}`);
  }
  const seo = { ...pageDefaults.projects.items[0]?.seo, socialTitle: "", socialDescription: "", image: "", imageAlt: "", index: true, follow: true, ...raw.seo };
  if (!seo.image && images[0]) { seo.image = images[0].src; seo.imageAlt ||= images[0].alt; }
  projects.push({ enabled: raw.enabled !== false, id, kind: raw.kind, name: raw.name, logo, liveUrl: raw.liveUrl || "", codeUrl: raw.codeUrl || "", group: raw.group || "", category: raw.category, title: raw.title, description: raw.description, tags: raw.tags || [], disciplines: raw.disciplines, detail: raw.detail, images, seo });
}

// Validate with the same rules as the admin editor.
const check = siteOnly ? { ok: true } : validatePageContent("projects", { items: projects });
if (!check.ok) { console.error("Validation failed:", check.errors); process.exit(1); }
console.log(`Prepared ${projects.length} project(s): ${projects.map((p) => p.id).join(", ")}`);

if (assetsOnly || dryRun) { console.log(dryRun ? "Dry run: database not changed." : "Assets converted."); process.exit(0); }
if (!process.env.MONGODB_URI?.trim()) { console.error("MONGODB_URI is not set; database not changed."); process.exit(1); }

const client = new MongoClient(process.env.MONGODB_URI.trim(), { serverSelectionTimeoutMS: 8000 });
try {
  const collection = client.db(process.env.MONGODB_DB?.trim() || "haris_portfolio").collection("site_content");
  if (!siteOnly) {
  const doc = await collection.findOne({ _id: "page:projects" });
  const existing = doc?.content?.items || [];
  const ids = new Set(projects.map((p) => p.id));
  const items = [...existing.map((item) => (ids.has(item.id) ? projects.find((p) => p.id === item.id) : item)), ...projects.filter((p) => !existing.some((item) => item.id === p.id))];
  const parsed = validatePageContent("projects", { items });
  if (!parsed.ok) { console.error("Merged content failed validation:", parsed.errors); process.exit(1); }
  const result = await collection.updateOne(
    doc ? { _id: "page:projects", revision: doc.revision } : { _id: "page:projects" },
    { $set: { content: parsed.value, updatedAt: new Date(), updatedBy: "seed" }, $inc: { revision: 1 } },
    { upsert: !doc },
  );
  if (doc && !result.matchedCount) throw Error("Projects changed during seeding. Run the seeder again.");
  const added = projects.filter((p) => !existing.some((item) => item.id === p.id)).length;
  console.log(`Saved projects: ${added} added, ${projects.length - added} updated, ${existing.length - (projects.length - added)} others kept.`);

  if (feature) {
    const work = await collection.findOne({ _id: "page:work" });
    const content = { ...pageDefaults.work, ...(work?.content || {}) };
    const current = String(content.featuredProjects || "").split(",").filter(Boolean);
    const next = [...new Set([...current, ...projects.map((p) => p.id)])].filter((id) => items.some((item) => item.id === id));
    const workResult = await collection.updateOne(
      work ? { _id: "page:work", revision: work.revision } : { _id: "page:work" },
      { $set: { content: { ...content, featuredProjects: next.join(",") }, updatedAt: new Date(), updatedBy: "seed" }, $inc: { revision: 1 } },
      { upsert: !work },
    );
    if (work && !workResult.matchedCount) throw Error("Work page changed during seeding. Run again with --feature.");
    console.log(`Work page now shows: ${next.join(", ")}`);
  }
  }
  // Footer social links from seed/site.json (also editable in Admin → Homepage → Footer).
  const sitePath = resolve(process.cwd(), "seed/site.json");
  if (existsSync(sitePath) && !only) {
    const footer = JSON.parse(readFileSync(sitePath, "utf8")).footer || {};
    const hosts = { footerX: ["x.com", "www.x.com", "twitter.com", "www.twitter.com"], footerLinkedIn: ["linkedin.com", "www.linkedin.com"], footerGitHub: ["github.com", "www.github.com"] };
    const set = {};
    for (const [key, value] of Object.entries(footer)) {
      if (!hosts[key] || typeof value !== "string") continue;
      if (value) { const url = new URL(value); if (url.protocol !== "https:" || !hosts[key].includes(url.hostname)) throw Error(`${key} must be an https link on ${hosts[key][0]}`); }
      set[`content.${key}`] = value;
    }
    if (Object.keys(set).length) {
      await collection.updateOne({ _id: "shared" }, { $set: { ...set, updatedAt: new Date(), updatedBy: "seed" }, $inc: { revision: 1 } }, { upsert: true });
      console.log(`Footer links: ${Object.entries(footer).filter(([, v]) => v).map(([k]) => k.replace("footer", "")).join(", ") || "cleared"}`);
    }
  }
  // About / Resume additions from seed/site.json. Idempotent: entries are matched by title, text is appended once.
  if (existsSync(sitePath) && !only) {
    const siteSeed = JSON.parse(readFileSync(sitePath, "utf8"));
    const projectIds = ((await collection.findOne({ _id: "page:projects" }))?.content?.items || []).map((item) => item.id);
    const patch = async (key, apply) => {
      const document = await collection.findOne({ _id: `page:${key}` });
      const content = structuredClone(document?.content || pageDefaults[key]);
      apply(content);
      const valid = validatePageContent(key, content, projectIds);
      if (!valid.ok) throw Error(`${key} seed is invalid: ${JSON.stringify(valid.errors)}`);
      if (JSON.stringify(content) === JSON.stringify(document?.content)) return console.log(`${key}: already up to date`);
      const result = await collection.updateOne(document ? { _id: `page:${key}`, revision: document.revision } : { _id: `page:${key}` }, { $set: { content, updatedAt: new Date(), updatedBy: "seed" }, $inc: { revision: 1 } }, { upsert: !document });
      if (document && !result.matchedCount) throw Error(`${key} changed during seeding. Run again.`);
      console.log(`${key}: updated`);
    };
    if (Array.isArray(siteSeed.workOrder)) await patch("work", (content) => {
      const current = String(content.featuredProjects || "").split(",").filter(Boolean);
      const ordered = siteSeed.workOrder.filter((id) => projectIds.includes(id));
      content.featuredProjects = [...new Set([...ordered, ...current.filter((id) => projectIds.includes(id))])].join(",");
    });
    if (siteSeed.workPage) await patch("work", (content) => { Object.assign(content, siteSeed.workPage); });
    // Per-page SEO: { "seo": { "work": { "title": ..., "description": ..., "index": true } } } is merged into each page.
    for (const [key, seo] of Object.entries(siteSeed.seo || {})) await patch(key, (content) => { content.seo = { ...content.seo, ...seo }; });
    if (siteSeed.home) {
      const home = await collection.findOne({ _id: "homepage" });
      const set = {};
      if (Array.isArray(siteSeed.home.featuredProjects)) set.featuredProjects = siteSeed.home.featuredProjects.filter((id) => projectIds.includes(id)).join(",");
      if (typeof siteSeed.home.workDescription === "string") set.workDescription = siteSeed.home.workDescription;
      for (const [k, v] of Object.entries(siteSeed.home.set || {})) if ((typeof v === "string" || (Array.isArray(v) && v.every((item) => typeof item === "string"))) && k in defaultHomeContent) set[k] = v;
      const merged = { ...defaultHomeContent, ...home?.content, ...set };
      const valid = validateHomeContent(merged, process.env.NEXT_PUBLIC_SITE_URL || "https://harrisdev.site", projectIds);
      if (!valid.ok) throw Error(`home seed is invalid: ${JSON.stringify(valid.errors)}`);
      if (Object.entries(set).every(([k, v]) => JSON.stringify(home?.content?.[k]) === JSON.stringify(v))) console.log("homepage: already up to date");
      else {
        const result = await collection.updateOne(home ? { _id: "homepage", revision: home.revision } : { _id: "homepage" }, { $set: { ...Object.fromEntries(Object.entries(set).map(([k, v]) => [`content.${k}`, v])), updatedAt: new Date(), updatedBy: "seed" }, $inc: { revision: 1 } }, { upsert: !home });
        if (home && !result.matchedCount) throw Error("Homepage changed during seeding. Run again.");
        console.log(`homepage: updated (${Object.keys(set).join(", ")})`);
      }
    }
    if (siteSeed.about) await patch("about", (content) => {
      const { biographyAppend, industriesAdd = [], set = {} } = siteSeed.about;
      Object.assign(content, set);
      if (biographyAppend && !content.biography.includes(biographyAppend)) content.biography = `${content.biography.trim()} ${biographyAppend}`;
      content.industries = [...new Set([...content.industries, ...industriesAdd])];
    });
    if (siteSeed.resume) await patch("resume", (content) => {
      const { set = {}, replaceSections = {}, sectionSet = {}, skillsReplace } = siteSeed.resume;
      for (const [k, v] of Object.entries(set)) content[k] = k === "seo" ? { ...content.seo, ...v } : v;
      const blankEntry = { organization: "", location: "", titleUrl: "", organizationUrl: "", credentialId: "", contributionGroups: [] };
      for (const [title, entries] of Object.entries(replaceSections)) {
        let section = content.sections.find((item) => item.title === title);
        if (!section) { section = { enabled: true, title, entries: [] }; content.sections.push(section); }
        section.entries = entries.map((entry) => ({ ...blankEntry, ...entry }));
      }
      for (const [title, values] of Object.entries(sectionSet)) { const section = content.sections.find((item) => item.title === title); if (section) Object.assign(section, values); }
      if (Array.isArray(skillsReplace)) content.skills = skillsReplace;
      for (const group of siteSeed.resume.skillGroups || []) {
        const index = content.skills.findIndex((item) => item.title === group.title);
        if (index >= 0) content.skills[index] = { ...content.skills[index], ...group }; else content.skills.unshift(group);
      }
      for (const [sectionTitle, entries] of Object.entries(siteSeed.resume.sectionEntries || {})) {
        let section = content.sections.find((item) => item.title === sectionTitle);
        if (!section) { section = { enabled: true, title: sectionTitle, entries: [] }; content.sections.push(section); }
        const blank = { organization: "", location: "", titleUrl: "", organizationUrl: "", credentialId: "", contributionGroups: [] };
        for (const [order, entry] of [...entries].entries()) {
          const index = section.entries.findIndex((item) => item.title === entry.title);
          if (index >= 0) section.entries[index] = { ...section.entries[index], ...entry };
          else section.entries.splice(sectionTitle === "Work Experience" ? 0 : order, 0, { ...blank, ...entry });
        }
      }
    });
  }
  console.log("Done. The live site refreshes its cached content within ~5 minutes.");
} finally {
  await client.close();
}
