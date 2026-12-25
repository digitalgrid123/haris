import { pageDefaults } from "./page-defaults.ts";
import { projectSlug } from "./project-slugs.ts";

export type PageKey = keyof typeof pageDefaults;
export type PageContent<K extends PageKey> = typeof pageDefaults[K];
export type Field = { key: string; label: string; type: "text" | "textarea" | "image" | "tags" | "boolean" | "number" | "object" | "list" | "spotify" | "projects"; max?: number; min?: number; optional?: boolean; fields?: Field[]; initial?: unknown; readonly?: boolean; default?: boolean | string };
const text = (key: string, label: string, max = 160): Field => ({ key, label, type: "text", max });
const image = (key: string, label: string): Field => ({ key, label, type: "image", optional: true, max: 500 });
const tags = (key: string, label: string): Field => ({ key, label, type: "tags", max: 20 });
const seo: Field = { key: "seo", label: "SEO & sharing", type: "object", fields: [text("title", "Page title", 100), { key: "description", label: "Meta description", type: "textarea", max: 300 }, tags("keywords", "Keywords"), { ...text("socialTitle", "Social sharing title", 100), optional: true }, { key: "socialDescription", label: "Social description", type: "textarea", max: 300, optional: true }, image("image", "Social image"), { ...text("imageAlt", "Social image alternative text", 200), optional: true }, { key: "index", label: "Allow indexing", type: "boolean" }, { key: "follow", label: "Allow following links", type: "boolean" }] };
const visible: Field = { key: "enabled", label: "Visible on website", type: "boolean", default: true };
const projectReference: Field = { key: "projectId", label: "Linked project ID (optional)", type: "text", max: 40, optional: true, default: "" };
const entry: Field[] = [visible, projectReference,text("date", "Date / period", 100), text("title", "Title"), text("subtitle", "Subtitle"), { key: "description", label: "Description", type: "textarea", max: 2000 }, tags("tags", "Tags")];
const entryInitial = { enabled: true, projectId: "", date: "To be added", title: "New entry", subtitle: "Details", description: "Add a description.", tags: [] };
export const newProjectInitial = {
  enabled: true, id: "new-project", kind: "website", name: "New project", logo: "", liveUrl: "", codeUrl: "", group: "", category: "Website",
  title: "Describe your project", description: "Describe what you built and why.", tags: [] as string[],
  disciplines: "Design and development", detail: "Add your project details.", images: [] as { src: string; alt: string; caption: string }[],
  seo: { title: "New project", description: "Describe your project.", keywords: [] as string[], socialTitle: "", socialDescription: "", image: "", imageAlt: "", index: true, follow: true },
};
export const pageSchemas: Record<PageKey, Field[]> = {
  about: [text("title", "Main heading"), { key: "lead", label: "Introduction", type: "textarea", max: 500 }, { key: "biography", label: "Biography", type: "textarea", max: 3000 }, { key: "philosophy", label: "Approach", type: "textarea", max: 2000 }, image("portrait", "Portrait"), text("portraitAlt", "Portrait alternative text", 200), tags("industries", "Industries"), tags("travel", "Travelled to"), tags("interests", "Interests"), tags("inspirations", "Inspirations"), text("listeningTitle", "Listening heading"), { key: "spotify", label: "Spotify track embed URL", type: "spotify", optional: true, max: 200 }, seo],
  resume: [text("name", "Name"), text("role", "Role"), text("experience", "Experience badge"), text("kicker", "Introduction"), image("portrait", "Portrait"), text("portraitAlt", "Portrait alternative text", 200), { key: "sections", label: "Resume sections", type: "list", min: 1, max: 10, initial: { enabled: true, title: "New section", entries: [entryInitial] }, fields: [visible, text("title", "Section heading"), { key: "entries", label: "Entries", type: "list", min: 0, max: 20, initial: entryInitial, fields: entry }] }, { key: "skills", label: "Skill groups", type: "list", min: 1, max: 10, initial: { enabled: true, title: "New skill group", tags: [] }, fields: [visible, text("title", "Group heading"), tags("tags", "Skills")] }, tags("interests", "Interests"), seo],
  photos: [text("title", "Heading"), text("caption", "Caption"), image("mascot", "Header image"), { key: "items", label: "Gallery images", type: "list", min: 0, max: 40, initial: { src: "", alt: "Describe the photo", width: 900, height: 600, album: "My photos", placeholder: false }, fields: [image("src", "Photo"), text("alt", "Alternative text", 200), { key: "width", label: "Width", type: "number", min: 1, max: 10000 }, { key: "height", label: "Height", type: "number", min: 1, max: 10000 }, text("album", "Album"), { key: "placeholder", label: "Mark as sample / placeholder", type: "boolean" }] }, seo],
  work: [{ key: "featuredProjects", label: "Displayed projects", type: "projects", optional: true, max: 1640 }, text("badge", "Intro badge"), text("title", "Heading before arrow"), text("titleEnd", "Heading after arrow"), { key: "description", label: "Introduction", type: "textarea", max: 600 }, text("eyebrow", "Section eyebrow"), text("heading", "Work section heading"), { key: "note", label: "Section note", type: "textarea", max: 600 }, seo],
  projects: [{ key: "items", label: "Project pages", type: "list", min: 0, max: 40, initial: newProjectInitial, fields: [visible, text("id", "Project ID / URL (lowercase letters, numbers, hyphens)", 40), text("kind", "Preview type: dashboard, website, store, mobile"), text("name", "Name"), { ...image("logo", "Project logo"), default: "" }, { ...text("liveUrl", "Live site URL (https://…)", 300), optional: true, default: "" }, { ...text("codeUrl", "Code / GitHub URL (https://…)", 300), optional: true, default: "" }, text("category", "Category"), { ...text("group", "Work page tab (e.g. Websites, Shopify & E-commerce, Browser Extensions, Backend)", 60), optional: true, default: "" }, text("title", "Heading"), { key: "description", label: "Description", type: "textarea", max: 2000 }, tags("tags", "Categories"), text("disciplines", "Disciplines separated by ·", 400), { key: "detail", label: "Project details", type: "textarea", max: 4000 }, { key: "images", label: "Additional project images", type: "list", min: 0, max: 12, initial: { src: "", alt: "Project screenshot", caption: "Screenshot" }, fields: [image("src", "Screenshot"), text("alt", "Alternative text", 200), text("caption", "Caption", 200)] }, seo] }],
};

export function isPageKey(value: string): value is PageKey { return Object.hasOwn(pageSchemas, value); }

export function validatePageContent<K extends PageKey>(key: K, input: unknown, projectIds: readonly string[] = pageDefaults.projects.items.map(item => item.id)) {
  const errors: Record<string, string> = {};
  function object(fields: Field[], raw: unknown, prefix = ""): Record<string, unknown> {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) { errors[prefix || "form"] = "Enter a valid content object."; return {}; }
    const source = raw as Record<string, unknown>;
    return Object.fromEntries(fields.map(field => {
      const path = prefix ? `${prefix}.${field.key}` : field.key;
      const legacyProject = key === "resume" && field.key === "projectId" ? pageDefaults.resume.sections.flatMap(section => section.entries).find(entry => entry.title === source.title)?.projectId : undefined;
      const value = source[field.key] === undefined ? legacyProject ?? field.default : source[field.key];
      if (field.type === "projects") {
        const ids = typeof value === "string" && value ? value.split(",") : [];
        const allowed = projectIds;
        if (typeof value !== "string" || ids.length > allowed.length || new Set(ids).size !== ids.length || ids.some(id => !allowed.includes(id))) errors[path] = "Choose unique existing projects.";
        return [field.key, ids.join(",")];
      }
      if (field.type === "object") return [field.key, object(field.fields || [], value, path)];
      if (field.type === "list") {
        if (!Array.isArray(value) || value.length < (field.min || 0) || value.length > (field.max || 40)) { errors[path] = `Use ${field.min || 0}–${field.max || 40} items.`; return [field.key, []]; }
        return [field.key, value.map((item, index) => object(field.fields || [], item, `${path}.${index}`))];
      }
      if (field.type === "boolean") { if (typeof value !== "boolean") errors[path] = "Choose a setting."; return [field.key, value === true]; }
      if (field.type === "number") { if (typeof value !== "number" || !Number.isSafeInteger(value) || value < (field.min || 0) || value > (field.max || 10000)) errors[path] = "Enter a valid whole number within the allowed range."; return [field.key, value]; }
      if (field.type === "tags") {
        if (!Array.isArray(value) || value.length > (field.max || 20) || value.some(item => typeof item !== "string" || !item.trim() || item.length > 60 || /[\u0000-\u001f]/.test(item))) { errors[path] = "Use up to 20 text tags of 1–60 characters."; return [field.key, []]; }
        return [field.key, [...new Set(value.map(item => item.trim()))]];
      }
      if (typeof value !== "string") { errors[path] = "Enter text."; return [field.key, ""]; }
      const normalized = value.trim();
      if (field.key === "projectId" && normalized && !projectIds.includes(normalized)) errors[path] = "Choose an existing project ID or leave this blank.";
      if ((!normalized && !field.optional) || normalized.length > (field.max || 160) || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(normalized) || (field.type !== "textarea" && /[\r\n]/.test(normalized))) errors[path] = "Check the required text and maximum length.";
      if ((field.key === "liveUrl" || field.key === "codeUrl") && normalized && !/^https:\/\/[^\s"<>]+$/.test(normalized)) errors[path] = "Use a full https:// link or leave this blank.";
      if (field.type === "image" && normalized && (!/^\/(?:images\/[A-Za-z0-9_./-]+\.(?:png|jpe?g|webp|avif)|media\/[a-f0-9]{24})$/.test(normalized) || normalized.includes(".."))) errors[path] = "Upload an image or use a local image path.";
      if (field.type === "spotify" && normalized && !/^https:\/\/open\.spotify\.com\/embed\/track\/[A-Za-z0-9]{22}$/.test(normalized)) errors[path] = "Use a Spotify track embed URL without query parameters.";
      return [field.key, normalized];
    }));
  }
  const value = object(pageSchemas[key], input);
  if (key === "projects" && Array.isArray(value.items)) {
    const items = value.items as Record<string, unknown>[];
    const ids = items.map(item => String(item.id));
    if (new Set(ids.map(projectSlug)).size !== ids.length) errors.items = "This project ID conflicts with an existing project URL. Choose another ID.";
    if (new Set(ids).size !== ids.length || ids.some(id => !/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(id) || id.length > 40)) errors.items = "Use unique project IDs of up to 40 lowercase letters, numbers, and hyphens, starting with a letter.";
    if (items.some(item => !["dashboard", "website", "store", "mobile"].includes(String(item.kind)))) errors.items = "Choose a preview type: dashboard, website, store, or mobile.";
    if (items.some(item => Array.isArray(item.images) && item.images.some(image => !(image as Record<string, unknown>).src))) errors.items = "Add images to each screenshot item, or remove empty items.";
  }
  if (key === "photos" && Array.isArray(value.items)) value.items.forEach((item, index) => { if (!(item as Record<string, unknown>).src) errors[`items.${index}.src`] = "Add a photo or delete this gallery item."; });
  if (new TextEncoder().encode(JSON.stringify(value)).byteLength > 240000) errors.form = "This page is too large. Shorten or remove some entries before saving.";
  return Object.keys(errors).length ? { ok: false as const, errors } : { ok: true as const, value: value as PageContent<K> };
}

export { pageDefaults };
