"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { connectionMessage, responseMessage } from "@/components/ui/request-feedback";
import { blogChecks, blogLimits, readingMinutes, slugify, validSlug, wordCount, type BlogContent } from "@/config/blog";
import { ImageUpload } from "./ImageUpload";
import styles from "@/app/admin/admin.module.css";
import blog from "@/app/admin/blog/blog-admin.module.css";

type Props = { slug?: string; initial: BlogContent; revision: number; published: boolean; hasDraft: boolean };
type Action = "draft" | "publish" | "unpublish";

const snippets: { label: string; text: string; select?: string }[] = [
  { label: "Heading", text: "\n\n## Section heading\n\n", select: "Section heading" },
  { label: "Bold", text: "**bold text**", select: "bold text" },
  { label: "Link", text: "[link text](/work)", select: "link text" },
  { label: "List", text: "\n\n- First point\n- Second point\n\n", select: "First point" },
  { label: "Code", text: "\n\n```tsx title=\"app/page.tsx\" {2}\nexport default function Page() {\n  return <h1>Hello</h1>;\n}\n```\n\n", select: "app/page.tsx" },
  { label: "Code tabs", text: "\n\n```ts title=\"server.ts\" tab\nexport const port = 3000;\n```\n\n```bash title=\"Terminal\" tab\nnpm run dev\n```\n\n", select: "server.ts" },
  { label: "Table", text: "\n\n| Option | Best for |\n| --- | --- |\n| One | Small sites |\n| Two | Large sites |\n\n", select: "Option" },
  { label: "Note", text: "\n\n> [!NOTE]\n> Something worth knowing.\n\n", select: "Something worth knowing." },
  { label: "YouTube", text: "\n\n![Video title](https://www.youtube.com/watch?v=VIDEO_ID)\n\n", select: "VIDEO_ID" },
];

export function BlogEditor({ slug: savedSlug, initial, revision: initialRevision, published: initialPublished, hasDraft: initialHasDraft }: Props) {
  const router = useRouter();
  const [post, setPost] = useState(initial);
  const [slug, setSlug] = useState(savedSlug || "");
  const [slugEdited, setSlugEdited] = useState(false);
  const [revision, setRevision] = useState(initialRevision);
  const [published, setPublished] = useState(initialPublished);
  const [hasDraft, setHasDraft] = useState(initialHasDraft);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState({ text: "", error: false });
  const [tagText, setTagText] = useState(initial.tags.join(", "));
  const [takeawayText, setTakeawayText] = useState(initial.takeaways.join("\n"));
  const [confirming, setConfirming] = useState(false);
  const body = useRef<HTMLTextAreaElement>(null);
  const file = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function change(values: Partial<BlogContent>) { setPost((current) => ({ ...current, ...values })); setDirty(true); }
  function insert(text: string, select?: string) {
    const area = body.current;
    if (!area) return;
    area.focus();
    const start = area.selectionStart;
    const chosen = area.value.slice(start, area.selectionEnd);
    const filled = select && chosen && !chosen.includes("\n") ? text.replace(select, () => chosen) : text;
    // execCommand keeps the browser's undo history; setRangeText is the fallback.
    if (!document.execCommand("insertText", false, filled)) { area.setRangeText(filled, start, area.selectionEnd, "end"); change({ body: area.value }); }
    if (select && filled === text) area.setSelectionRange(start + text.indexOf(select), start + text.indexOf(select) + select.length);
  }

  async function request(method: "PUT" | "DELETE", payload: unknown) {
    setBusy(true); setNotice({ text: "", error: false });
    try {
      const response = await fetch(`/api/admin/blog/${slug}`, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload), signal: AbortSignal.timeout(20000) });
      if (response.status === 401) { setNotice({ text: "Your session ended. Sign in again in another tab, then save here.", error: true }); return null; }
      const result = await response.clone().json().catch(() => ({}));
      setErrors(result.errors || {});
      setNotice({ text: await responseMessage(response, response.ok ? "Saved." : "The post could not be saved. Please try again."), error: !response.ok });
      return response.ok ? result : null;
    } catch (error) { setNotice({ text: connectionMessage(error, "Saving"), error: true }); return null; }
    finally { setBusy(false); }
  }

  async function save(action: Action) {
    if (!validSlug(slug)) { setErrors({ slug: "Use lowercase letters, numbers and dashes." }); setNotice({ text: "Add a title and an address first.", error: true }); return; }
    const result = await request("PUT", { action, revision, content: post });
    if (!result) return;
    setRevision(result.revision); setPublished(result.published); setHasDraft(result.hasDraft); setPost(result.content); setDirty(false);
    if (!savedSlug) router.replace(`/admin/blog/${slug}`);
  }

  async function remove() {
    if (await request("DELETE", { confirm: true })) { setDirty(false); router.push("/admin/blog"); router.refresh(); }
  }

  async function upload(selected?: File) {
    if (!selected) return;
    if (selected.size > 4 * 1024 * 1024) { setNotice({ text: "Choose a file under 4 MB. For longer audio or video, use YouTube or link to a hosted file.", error: true }); return; }
    setBusy(true); setNotice({ text: "Uploading…", error: false });
    try {
      const form = new FormData(); form.append("file", selected);
      const response = await fetch("/api/admin/media?kind=media", { method: "POST", body: form, signal: AbortSignal.timeout(60000) });
      if (!response.ok) { setNotice({ text: await responseMessage(response, "The upload failed. Please try again."), error: true }); return; }
      const result = await response.json();
      insert(`\n\n![Describe this file](${result.url}${result.width ? `#${result.width}x${result.height}` : ""})\n\n`, "Describe this file");
      setNotice({ text: "Uploaded. Replace the highlighted text with a caption.", error: false });
    } catch (error) { setNotice({ text: connectionMessage(error, "Uploading"), error: true }); }
    finally { setBusy(false); if (file.current) file.current.value = ""; }
  }

  const field = (key: string, label: string, control: ReactNode, help = "", count?: [number, number]) => <div className={styles.editorField}>
    <label htmlFor={`blog-${key}`}>{label}</label>{control}
    <div className={styles.fieldHelp} id={`help-${key}`}><span>{errors[key] ? <span className={styles.fieldError} role="alert">{errors[key]}</span> : help}</span>{count && <span>{count[0]} / {count[1]}</span>}</div>
  </div>;
  const attributes = (key: string) => ({ id: `blog-${key}`, "aria-invalid": Boolean(errors[key]), "aria-describedby": `help-${key}` });

  return <div className={blog.grid} aria-busy={busy}>
    <div>
      <section className={styles.editorSection}><div className={styles.editorFields}>
        {field("title", "Title", <input {...attributes("title")} value={post.title} maxLength={blogLimits.title} onChange={(event) => { change({ title: event.target.value }); if (!savedSlug && !slugEdited) setSlug(slugify(event.target.value)); }} />, "", [post.title.length, blogLimits.title])}
        {field("slug", "Address", <input {...attributes("slug")} value={slug} readOnly={Boolean(savedSlug)} maxLength={80} onChange={(event) => { setSlug(event.target.value.toLowerCase()); setSlugEdited(true); setDirty(true); }} />, savedSlug ? "Fixed after the first save, so links and rankings are kept." : `/blog/${slug || "your-title"}`)}
        {field("description", "Description", <textarea {...attributes("description")} rows={3} value={post.description} maxLength={blogLimits.description} onChange={(event) => change({ description: event.target.value })} />, "Shown under the title and in search results.", [post.description.length, blogLimits.description])}
        <div className={styles.editorField}>
          <label htmlFor="blog-body">Article</label>
          <div className={blog.tools} role="toolbar" aria-label="Insert">{snippets.map((item) => <button key={item.label} type="button" onClick={() => insert(item.text, item.select)}>{item.label}</button>)}<button type="button" disabled={busy} onClick={() => file.current?.click()}>Image, MP3 or video</button></div>
          <textarea ref={body} className={blog.body} {...attributes("body")} value={post.body} maxLength={blogLimits.body} spellCheck onChange={(event) => change({ body: event.target.value })} />
          <input ref={file} type="file" hidden accept="image/jpeg,image/png,image/webp,image/avif,audio/*,video/mp4,video/webm" onChange={(event) => void upload(event.target.files?.[0])} />
          <div className={styles.fieldHelp} id="help-body"><span>{errors.body ? <span className={styles.fieldError} role="alert">{errors.body}</span> : "Markdown. Files up to 4 MB; use YouTube for anything longer."}</span><span>{wordCount(post.body)} words · {readingMinutes(post.body)} min</span></div>
        </div>
      </div></section>
      <section className={styles.editorSection}><div className={styles.editorSectionHeading}><h2>Answers</h2><span>For search and AI assistants</span></div><div className={styles.editorFields}>
        {field("answer", "Quick answer", <textarea {...attributes("answer")} rows={4} value={post.answer} maxLength={blogLimits.answer} onChange={(event) => change({ answer: event.target.value })} />, "Two or three sentences that answer the title on their own.", [post.answer.length, blogLimits.answer])}
        {field("takeaways", "Key takeaways", <textarea {...attributes("takeaways")} rows={4} value={takeawayText} onChange={(event) => { setTakeawayText(event.target.value); change({ takeaways: event.target.value.split("\n").filter((line) => line.trim()) }); }} />, `One per line, up to ${blogLimits.takeaways}.`)}
        <div className={styles.editorField}><label>Common questions</label><div className={styles.editorFields}>{post.faqs.map((faq, index) => <div key={index} className={blog.faq}>
          <input aria-label={`Question ${index + 1}`} placeholder="Question" value={faq.question} maxLength={blogLimits.question} onChange={(event) => change({ faqs: post.faqs.map((item, at) => (at === index ? { ...item, question: event.target.value } : item)) })} />
          <textarea aria-label={`Answer ${index + 1}`} placeholder="Answer" rows={3} value={faq.answer} maxLength={blogLimits.faqAnswer} onChange={(event) => change({ faqs: post.faqs.map((item, at) => (at === index ? { ...item, answer: event.target.value } : item)) })} />
          <button type="button" onClick={() => change({ faqs: post.faqs.filter((_, at) => at !== index) })}>Remove question {index + 1}</button>
        </div>)}{errors.faqs && <p className={styles.fieldError} role="alert">{errors.faqs}</p>}<button type="button" className={styles.secondaryButton} disabled={post.faqs.length >= blogLimits.faqs} onClick={() => change({ faqs: [...post.faqs, { question: "", answer: "" }] })}>Add question</button></div></div>
      </div></section>
      <section className={styles.editorSection}><div className={styles.editorSectionHeading}><h2>Cover and search</h2></div><div className={styles.editorFields}>
        <div className={styles.editorField}><label>Cover image</label><ImageUpload label="Cover image" value={post.cover} disabled={busy} onBusy={setBusy} onChange={(cover) => change({ cover })} />{errors.cover && <p className={styles.fieldError} role="alert">{errors.cover}</p>}</div>
        {field("coverAlt", "Cover description", <input {...attributes("coverAlt")} value={post.coverAlt} maxLength={blogLimits.coverAlt} onChange={(event) => change({ coverAlt: event.target.value })} />, "What the image shows, for people who cannot see it.")}
        {field("tags", "Topics", <input {...attributes("tags")} value={tagText} onChange={(event) => { setTagText(event.target.value); change({ tags: event.target.value.split(",").map((tag) => tag.trim()).filter(Boolean) }); }} />, `Separate with commas, up to ${blogLimits.tags}. The first one is shown on cards.`)}
        {field("seoTitle", "Search title (optional)", <input {...attributes("seoTitle")} value={post.seoTitle} maxLength={blogLimits.seoTitle} onChange={(event) => change({ seoTitle: event.target.value })} />, "A shorter title for search results. Leave empty to use the title.", [post.seoTitle.length, blogLimits.seoTitle])}
        <div className={styles.indexSettings}><label className={styles.checkboxCard}><input type="checkbox" checked={post.index} onChange={(event) => change({ index: event.target.checked })} /><span><strong>Show in search engines</strong></span></label></div>
        <div className={styles.searchPreview}><p className={styles.eyebrow}>Search preview</p><span>/blog/{slug}</span><h3>{post.seoTitle || post.title || "Post title"}</h3><p>{post.description || "Your description appears here."}</p></div>
      </div></section>
    </div>
    <aside className={blog.side}>
      <div className={blog.panel}>
        <span className={styles.contentStatus} data-draft={dirty || hasDraft || !published}>{dirty ? "Unsaved changes" : !published ? "Draft" : hasDraft ? "Live, with unpublished edits" : "Live"}</span>
        <div className={blog.buttons}>
          <button type="button" className={styles.primaryButton} disabled={busy} onClick={() => save("publish")}>{published ? "Publish changes" : "Publish"}</button>
          <button type="button" className={styles.secondaryButton} disabled={busy} onClick={() => save("draft")}>Save draft</button>
          {published && savedSlug && <Link className={styles.secondaryButton} href={`/admin/blog/${slug}/stats`}>Stats</Link>}
          {savedSlug && <a className={styles.secondaryButton} href={`/admin/blog/${slug}/preview`} target="_blank" rel="noopener noreferrer">Preview last save</a>}
          {published && <a className={styles.secondaryButton} href={`/blog/${slug}`} target="_blank" rel="noopener noreferrer">View live post</a>}
          {published && <button type="button" className={styles.secondaryButton} disabled={busy} onClick={() => save("unpublish")}>Take offline</button>}
          {savedSlug && (confirming ? <><button type="button" className={styles.dangerButton} disabled={busy} onClick={remove}>Yes, delete forever</button><button type="button" className={styles.secondaryButton} onClick={() => setConfirming(false)}>Keep post</button></> : <button type="button" className={styles.removeImageButton} disabled={busy} onClick={() => setConfirming(true)}>Delete post</button>)}
        </div>
        <p className={styles.editorFeedback} data-error={notice.error} role={notice.error ? "alert" : "status"}>{notice.text}</p>
      </div>
      <div className={blog.panel}><h2>Before you publish</h2><p>Suggestions, not requirements.</p><ul className={blog.checks}>{blogChecks(post).map((check) => <li key={check.label} data-ok={check.ok}><span>{check.label}<span className={styles.visuallyHidden}>{check.ok ? " (done)" : " (to do)"}</span></span></li>)}</ul></div>
      <Link href="/admin/blog" className={styles.backLink}>All posts</Link>
    </aside>
  </div>;
}
