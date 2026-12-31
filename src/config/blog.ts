// Blog content rules, shared by the admin editor, the write API and the tests (keep it free of import aliases).
export type BlogFaq = { question: string; answer: string };
export type BlogContent = {
  title: string;
  description: string;
  /** A direct answer of two or three sentences, shown first. Search and AI answers tend to quote this. */
  answer: string;
  takeaways: string[];
  body: string;
  tags: string[];
  cover: string;
  coverAlt: string;
  faqs: BlogFaq[];
  seoTitle: string;
  index: boolean;
};

export const emptyPost: BlogContent = { title: "", description: "", answer: "", takeaways: [], body: "", tags: [], cover: "", coverAlt: "", faqs: [], seoTitle: "", index: true };
export const blogLimits = { title: 110, description: 200, answer: 600, takeaways: 6, takeaway: 200, body: 80000, tags: 6, tag: 30, faqs: 10, question: 200, faqAnswer: 1000, seoTitle: 100, coverAlt: 200 } as const;

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const reservedSlugs = new Set(["new", "rss", "opengraph-image"]);
export const validSlug = (slug: unknown): slug is string => typeof slug === "string" && slug.length <= 80 && slugPattern.test(slug) && !reservedSlugs.has(slug);
export const slugify = (text: string) => text.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f'’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80).replace(/-$/, "");
export const blogPath = (slug: string) => `/blog/${slug}`;

export type BlogValidation = { ok: true; value: BlogContent } | { ok: false; errors: Record<string, string> };

/** Drafts only need a title; publishing needs everything a reader and a search result need. */
export function validateBlogPost(input: unknown, publishing = true): BlogValidation {
  const source = (input && typeof input === "object" && !Array.isArray(input) ? input : {}) as Record<string, unknown>;
  const errors: Record<string, string> = {};
  const text = (key: keyof typeof blogLimits & keyof BlogContent, required: boolean) => {
    const value = source[key] ?? "";
    if (typeof value !== "string") { errors[key] = "Enter text."; return ""; }
    const clean = key === "body" ? value.replace(/\r\n?/g, "\n").trim() : value.replace(/\s+/g, " ").trim();
    if (!clean && required) errors[key] = "This is required.";
    if (clean.length > blogLimits[key]) errors[key] = `Use at most ${blogLimits[key]} characters.`;
    return clean;
  };
  const list = (key: "takeaways" | "tags", max: number) => {
    const value = source[key] ?? [];
    if (!Array.isArray(value) || value.some((item) => typeof item !== "string")) { errors[key] = "Enter a list of text."; return []; }
    const seen = new Set<string>();
    const clean = (value as string[]).map((item) => item.replace(/\s+/g, " ").trim()).filter((item) => item && !seen.has(item.toLowerCase()) && Boolean(seen.add(item.toLowerCase())));
    if (clean.length > blogLimits[key]) errors[key] = `Use at most ${blogLimits[key]}.`;
    if (clean.some((item) => item.length > max)) errors[key] = `Keep each one under ${max} characters.`;
    return clean;
  };
  const value: BlogContent = {
    title: text("title", true),
    description: text("description", publishing),
    answer: text("answer", false),
    takeaways: list("takeaways", blogLimits.takeaway),
    body: text("body", publishing),
    tags: list("tags", blogLimits.tag),
    cover: "",
    coverAlt: text("coverAlt", false),
    faqs: [],
    seoTitle: text("seoTitle", false),
    index: source.index !== false,
  };
  const cover = source.cover ?? "";
  if (typeof cover !== "string" || (cover && !/^\/(?!\/)[^\s\\]{1,300}$/.test(cover))) errors.cover = "Upload a cover image, or use a path on this site.";
  else value.cover = cover;
  if (value.cover && !value.coverAlt && publishing) errors.coverAlt = "Describe the cover image.";
  const faqs = source.faqs ?? [];
  if (!Array.isArray(faqs)) errors.faqs = "Enter a list of questions.";
  else {
    value.faqs = faqs.map((item) => ({ question: String(item?.question ?? "").replace(/\s+/g, " ").trim(), answer: String(item?.answer ?? "").trim() })).filter((item) => item.question || item.answer);
    if (value.faqs.length > blogLimits.faqs) errors.faqs = `Use at most ${blogLimits.faqs} questions.`;
    if (value.faqs.some((item) => item.question.length > blogLimits.question || item.answer.length > blogLimits.faqAnswer)) errors.faqs = "A question or answer is too long.";
    if (publishing && value.faqs.some((item) => !item.question || !item.answer)) errors.faqs = "Every question needs an answer.";
  }
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, value };
}

export const wordCount = (body: string) => body.replace(/^(```|~~~)[\s\S]*?^\1/gm, " ").replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1").match(/[\p{L}\p{N}][\p{L}\p{N}'’.-]*/gu)?.length || 0;
export const readingMinutes = (body: string) => {
  const codeLines = (body.match(/^(```|~~~)[\s\S]*?^\1/gm) || []).join("\n").split("\n").length;
  return Math.max(1, Math.round(wordCount(body) / 220 + codeLines / 40));
};

/** Quick checks shown beside the editor. They are advice, never blockers. */
export function blogChecks(post: BlogContent): { label: string; ok: boolean }[] {
  const prose = post.body.replace(/^(```|~~~)[\s\S]*?^\1/gm, "");
  const title = post.seoTitle || post.title;
  return [
    { label: "Search title is 30–65 characters", ok: title.length >= 30 && title.length <= 65 },
    { label: "Description is 80–160 characters", ok: post.description.length >= 80 && post.description.length <= 160 },
    { label: "Quick answer is filled in", ok: post.answer.length >= 60 },
    { label: "At least two section headings (##)", ok: (prose.match(/^## /gm) || []).length >= 2 },
    { label: "At least two questions answered", ok: post.faqs.filter((item) => item.question && item.answer).length >= 2 },
    { label: "Images and media have captions", ok: !/!\[\s*\]\(/.test(prose) },
    { label: "Links to your portfolio (/work, /about…)", ok: /\]\(\/(?!blog|media|images)[^)]*\)/.test(prose) },
  ];
}
