export const defaultHomeContent = {
  coverTitle: "HARRIS",
  coverYear: "2026",
  name: "Haris",
  role: "Software Engineer",
  heroChip: "Clean Code 🤝 Thoughtful Experiences",
  heroDescription: "Freelance software developer in Lahore building frontend and full-stack web apps, Shopify stores and AI-powered products with React, Next.js and TypeScript.",
  heroButton: "Contact Me",
  experience: "4+ Years Experience",
  portraitAlt: "Head-and-shoulders portrait of Haris wearing round glasses and a black polo.",
  portraitMonochrome: "/images/haris-editorial-monochrome-v2.webp",
  portraitColor: "/images/haris-editorial-color-v2.webp",
  workEyebrow: "My work",
  workTitle: "Selected Work",
  workDescription: "Projects and case studies will be shared here.",
  workButton: "View all work",
  featuredProjects: "",
  contactEyebrow: "A conversation is a good start",
  contactTitle: "Let's shape your next idea.",
  contactNoteTitle: "Good work starts with a clear conversation.",
  contactNote: "Have an idea, a question, or a project in mind? Tell me a little about it and what you'd like to build.",
  contactCaption: "Your next project can start with a simple hello.",
  formTitle: "Got an inquiry?",
  formDescription: "Have a project in mind? Send me a message.",
  formButton: "Send message",
  formNamePlaceholder: "Your name",
  formEmailPlaceholder: "you@example.com",
  formMessagePlaceholder: "A little about your idea…",
  footerText: "© 2026 Haris. All rights reserved.",
  footerBrand: "haris.",
  footerX: "",
  footerLinkedIn: "",
  footerGitHub: "",
  seoTitle: "Muhammad Haris — Freelance Software & Shopify Developer",
  seoDescription: "Freelance software developer in Lahore for frontend (React, Next.js), full-stack, Shopify and AI web apps. Hire Muhammad Haris for your next project.",
  seoKeywords: ["Muhammad Haris", "freelancer", "freelance developer Lahore", "software developer", "software engineer Lahore", "frontend developer", "React developer", "Next.js developer", "full-stack developer", "Shopify developer", "AI developer"],
  seoCanonical: "",
  seoOgTitle: "",
  seoOgDescription: "",
  seoImage: "/images/haris-editorial-color-v2.webp",
  seoImageAlt: "Muhammad Haris, Software Engineer",
  seoTwitterHandle: "",
  seoIndex: true,
  seoFollow: true,
};

export type HomeContent = typeof defaultHomeContent;
export type HomeTextKey = { [K in keyof HomeContent]: HomeContent[K] extends string ? K : never }[keyof HomeContent];
type Field = { key: HomeTextKey | "seoKeywords"; label: string; group: string; max: number; optional?: boolean; multiline?: boolean; hint?: string };
export const homeFields: Field[] = [
  { key: "coverTitle", label: "Opening title", group: "Introduction", max: 24 },
  { key: "coverYear", label: "Opening year", group: "Introduction", max: 4 },
  { key: "name", label: "Your name", group: "Hero", max: 60 },
  { key: "role", label: "Main heading / role", group: "Hero", max: 90 },
  { key: "heroChip", label: "Intro badge", group: "Hero", max: 100 },
  { key: "heroDescription", label: "Introduction", group: "Hero", max: 400, multiline: true },
  { key: "heroButton", label: "Contact button", group: "Hero", max: 40 },
  { key: "experience", label: "Experience badge", group: "Hero", max: 60 },
  { key: "portraitAlt", label: "Portrait alternative text", group: "Hero", max: 200 },
  { key: "portraitMonochrome", label: "Fallback portrait image", group: "Hero", max: 500, optional: true, hint: "Shown only when no main portrait is set. Uploaded images are publicly accessible." },
  { key: "portraitColor", label: "Main portrait image", group: "Hero", max: 500, optional: true, hint: "The portrait shown in the homepage hero." },
  { key: "workEyebrow", label: "Section eyebrow", group: "Selected work", max: 100 },
  { key: "workTitle", label: "Section heading", group: "Selected work", max: 100 },
  { key: "workDescription", label: "Section description", group: "Selected work", max: 400, multiline: true },
  { key: "workButton", label: "All projects button", group: "Selected work", max: 60 },
  { key: "featuredProjects", label: "Selected projects", optional: true, group: "Selected work", max: 160, hint: "Add or remove projects and arrange their display order." },
  { key: "contactEyebrow", label: "Section eyebrow", group: "Contact", max: 100 },
  { key: "contactTitle", label: "Section heading", group: "Contact", max: 120 },
  { key: "contactNoteTitle", label: "Note heading", group: "Contact", max: 160 },
  { key: "contactNote", label: "Note text", group: "Contact", max: 1000, multiline: true },
  { key: "contactCaption", label: "Note caption", group: "Contact", max: 160 },
  { key: "formTitle", label: "Form heading", group: "Contact", max: 100 },
  { key: "formDescription", label: "Form description", group: "Contact", max: 300 },
  { key: "formButton", label: "Send button", group: "Contact", max: 40 },
  { key: "formNamePlaceholder", label: "Name field placeholder", group: "Contact", max: 100 },
  { key: "formEmailPlaceholder", label: "Email field placeholder", group: "Contact", max: 100 },
  { key: "formMessagePlaceholder", label: "Message field placeholder", group: "Contact", max: 160 },
  { key: "footerText", label: "Copyright text", group: "Footer", max: 180 },
  { key: "footerBrand", label: "Footer brand", group: "Footer", max: 60 },
  { key: "footerX", label: "X profile URL", group: "Footer", max: 500, optional: true, hint: "HTTPS profile URL. Leave blank to hide the link." },
  { key: "footerLinkedIn", label: "LinkedIn profile URL", group: "Footer", max: 500, optional: true, hint: "HTTPS profile URL. Leave blank to hide the link." },
  { key: "footerGitHub", label: "GitHub profile URL", group: "Footer", max: 500, optional: true, hint: "HTTPS profile URL. Leave blank to hide the link." },
  { key: "seoTitle", label: "SEO title", group: "SEO", max: 100, hint: "Aim for 50–60 characters. Used as the complete page title." },
  { key: "seoDescription", label: "Meta description", group: "SEO", max: 300, multiline: true, hint: "Aim for 140–160 characters. Search engines may choose a different excerpt." },
  { key: "seoKeywords", label: "Keywords", group: "SEO", max: 400, optional: true, hint: "Optional comma-separated terms. Google does not use meta keywords for ranking." },
  { key: "seoCanonical", label: "Canonical URL", group: "SEO", max: 500, optional: true, hint: "Leave blank to use your configured homepage URL. Only the homepage URL on your own site is accepted." },
  { key: "seoOgTitle", label: "Social sharing title", group: "SEO", max: 100, optional: true, hint: "Leave blank to use the SEO title." },
  { key: "seoOgDescription", label: "Social sharing description", group: "SEO", max: 300, optional: true, multiline: true },
  { key: "seoImage", label: "Social sharing image", group: "SEO", max: 500, optional: true, hint: "The photo shown on the generated 1200 × 630 sharing card (LinkedIn, X, WhatsApp). A public /images/... path or HTTPS URL. A square portrait works best." },
  { key: "seoImageAlt", label: "Social image alternative text", group: "SEO", max: 200, optional: true },
  { key: "seoTwitterHandle", label: "X / Twitter handle", group: "SEO", max: 16, optional: true, hint: "Optional, e.g. @yourname." },
];

export function validateHomeContent(input: unknown, siteUrl: string, projectIds?: readonly string[]) {
  const errors: Record<string, string> = {};
  if (!input || typeof input !== "object" || Array.isArray(input)) return { ok: false as const, errors: { form: "Submit a valid homepage document." } };
  const source = input as Record<string, unknown>;
  const content = { ...defaultHomeContent };
  for (const field of homeFields) {
    const raw = source[field.key];
    if (field.key === "seoKeywords") {
      const keywords = normalizeKeywords(raw);
      if (!keywords.ok) errors.seoKeywords = keywords.error;
      else content.seoKeywords = keywords.value;
      continue;
    }
    if (typeof raw !== "string") { errors[field.key] = "Enter text for this field."; continue; }
    const value = raw.trim();
    if ((!value && !field.optional) || value.length > field.max || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(value) || (!field.multiline && /[\r\n]/.test(value))) {
      errors[field.key] = `Use ${field.optional ? "0" : "1"}–${field.max} characters${field.multiline ? "" : " on one line"}.`;
    } else content[field.key] = value;
  }
  for (const key of ["seoIndex", "seoFollow"] as const) {
    if (typeof source[key] !== "boolean") errors[key] = "Choose an indexing setting.";
    else content[key] = source[key];
  }
  if (!/^\d{4}$/.test(content.coverYear)) errors.coverYear = "Enter a four-digit year.";
  const ids = content.featuredProjects ? content.featuredProjects.split(",").map(id => id.trim()) : [];
  const allowedIds = projectIds || [];
  if (ids.length > 8 || new Set(ids).size !== ids.length || ids.some(id => !allowedIds.includes(id))) errors.featuredProjects = "Choose 1–8 unique existing project IDs.";
  else content.featuredProjects = ids.join(",");
  if (content.seoCanonical) {
    try {
      const url = new URL(content.seoCanonical);
      if (!["http:", "https:"].includes(url.protocol) || url.origin !== new URL(siteUrl).origin || url.pathname !== "/" || url.search || url.hash || url.username || url.password) throw new Error();
      content.seoCanonical = url.href;
    } catch { errors.seoCanonical = "Use your configured homepage URL without a query or fragment, or leave blank."; }
  }
  if (content.seoImage) {
    try {
      const value = content.seoImage;
      const local = value.startsWith("/") && !value.startsWith("//");
      const url = local ? new URL(value, siteUrl) : new URL(value);
      if ((!local && url.protocol !== "https:") || /[\\\s]/.test(value) || url.username || url.password) throw new Error();
    } catch { errors.seoImage = "Use a local image path or an HTTPS image URL."; }
  }
  if (content.seoTwitterHandle && !/^@[A-Za-z0-9_]{1,15}$/.test(content.seoTwitterHandle)) errors.seoTwitterHandle = "Use @ followed by 1–15 letters, numbers, or underscores.";
  for (const key of ["portraitMonochrome", "portraitColor"] as const) {
    if (content[key] && (!/^\/(?:images\/[A-Za-z0-9_./-]+\.(?:png|jpe?g|webp|avif)|media\/[a-f0-9]{24})$/.test(content[key]) || content[key].includes(".."))) errors[key] = "Upload an image or use a valid local image path.";
  }
  for (const key of ["footerX", "footerLinkedIn", "footerGitHub"] as const) {
    if (!content[key]) continue;
    try {
      const url = new URL(content[key]);
      const allowed = key === "footerX" ? ["x.com", "www.x.com", "twitter.com", "www.twitter.com"] : key === "footerGitHub" ? ["github.com", "www.github.com"] : ["linkedin.com", "www.linkedin.com"];
      if (url.protocol !== "https:" || !allowed.includes(url.hostname) || url.username || url.password) throw new Error();
    } catch { errors[key] = "Use a valid HTTPS profile URL on the matching social platform."; }
  }
  return Object.keys(errors).length ? { ok: false as const, errors } : { ok: true as const, value: content };
}

export function normalizeKeywords(input: unknown) {
  const values = typeof input === "string" ? input.split(",") : input;
  if (!Array.isArray(values) || values.some(value => typeof value !== "string")) return { ok: false as const, error: "Add keywords as a list of text values." };
  const value: string[] = [];
  const seen = new Set<string>();
  for (const item of values) {
    const keyword = (item as string).trim().replace(/\s+/g, " ");
    if (!keyword) continue;
    if (keyword.length > 60 || /[,\u0000-\u001f\u007f]/.test((item as string).trim())) return { ok: false as const, error: "Each keyword must be a single line of 1–60 characters, without commas." };
    const key = keyword.toLowerCase();
    if (!seen.has(key)) { value.push(keyword); seen.add(key); }
  }
  if (value.length > 20 || value.join(", ").length > 400) return { ok: false as const, error: "Use up to 20 keywords and 400 characters in total." };
  return { ok: true as const, value };
}

export const sharedContentKeys = homeFields.filter(field => ["Contact", "Footer"].includes(field.group)).map(field => field.key);

export function selectContentScope(input: HomeContent, scope: "homepage" | "shared") {
  return Object.fromEntries(Object.entries(input).filter(([key]) => sharedContentKeys.includes(key as HomeTextKey) === (scope === "shared"))) as Partial<HomeContent>;
}
