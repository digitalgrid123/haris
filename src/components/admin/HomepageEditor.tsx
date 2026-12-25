"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { homeFields, validateHomeContent, type HomeContent } from "@/config/home-content";
import { connectionMessage } from "@/components/ui/request-feedback";
import styles from "@/app/admin/admin.module.css";
import { ProjectPicker } from "./ProjectPicker";
import { ImageUpload } from "./ImageUpload";
import { KeywordsInput } from "./KeywordsInput";
import { useProjectCatalog } from "./useProjectCatalog";

export function HomepageEditor({ initial, revision: initialRevision, updatedAt: initialUpdatedAt, hasDraft: initialHasDraft = false, scope = "homepage" }: { initial: HomeContent; revision: number; updatedAt: string | null; hasDraft?: boolean; scope?: "homepage" | "shared" }) {
  const router = useRouter();
  const projects = useProjectCatalog();
  const formRef = useRef<HTMLFormElement>(null);
  const [content, setContent] = useState(initial);
  const [baseline, setBaseline] = useState(JSON.stringify(initial));
  const [revision, setRevision] = useState(initialRevision);
  const [updatedAt, setUpdatedAt] = useState(initialUpdatedAt);
  const [pending, setPending] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [hasDraft, setHasDraft] = useState(initialHasDraft);
  const [savingAction, setSavingAction] = useState<"draft" | "publish">("publish");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState("");
  const [failed, setFailed] = useState(false);
  const [activeGroup, setActiveGroup] = useState(scope === "shared" ? "Contact" : "Introduction");
  const dirty = JSON.stringify(content) !== baseline;
  const editableFields = homeFields.filter(field => ["Contact", "Footer"].includes(field.group) === (scope === "shared"));
  const groups = [...new Set(editableFields.map(field => field.group))];
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  function focusError(fields: Record<string, string>) {
    const field = editableFields.find(field => fields[field.key]);
    if (field) {
      setActiveGroup(field.group);
      requestAnimationFrame(() => formRef.current?.querySelector<HTMLInputElement | HTMLTextAreaElement>(`[name="${field.key}"]`)?.focus());
    }
  }
  async function publish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || uploading) return;
    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const action = submitter?.value === "draft" ? "draft" : "publish";
    setSavingAction(action);
    setNotice("");
    const validated = validateHomeContent(content, process.env.NEXT_PUBLIC_SITE_URL || "https://example.com", projects.map(project => project.id));
    if (!validated.ok) { setErrors(validated.errors); setFailed(true); setNotice("Please check the highlighted fields."); focusError(validated.errors); return; }
    setErrors({});
    setPending(true);
    try {
      const response = await fetch(scope === "shared" ? "/api/admin/shared" : "/api/admin/homepage", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ content: validated.value, revision, action }), signal: AbortSignal.timeout(20000) });
      if (response.status === 401) { router.replace("/admin/login"); return; }
      const result = await response.json().catch(() => null);
      if (!response.ok) {
        const fieldErrors = result?.errors && typeof result.errors === "object" ? result.errors as Record<string, string> : {};
        setErrors(fieldErrors); focusError(fieldErrors); setFailed(true);
        setNotice(typeof result?.message === "string" ? result.message : "Your changes could not be saved. Please try again.");
        return;
      }
      if (!Number.isSafeInteger(result?.revision) || !result?.content) throw new Error("Invalid response");
      setContent(result.content); setBaseline(JSON.stringify(result.content)); setRevision(result.revision); setUpdatedAt(result.updatedAt); setFailed(false);
      setHasDraft(result.hasDraft === true);
      setNotice(action === "draft" ? "Draft saved. Your live pages are unchanged." : scope === "shared" ? "Shared sections published. Your changes are live across the site." : "Homepage published. Your changes are live on the next page load.");
    } catch (error) { setFailed(true); setNotice(connectionMessage(error, "Publishing")); }
    finally { setPending(false); }
  }
  return <form ref={formRef} className={styles.editor} onSubmit={publish} aria-busy={pending} noValidate>
    <aside className={styles.editorSidebar}><p className={styles.eyebrow}>Page sections</p><div role="tablist" aria-label="Content sections" aria-orientation="vertical" className={styles.sectionTabs}>{groups.map((group, index) => <button key={group} type="button" role="tab" id={`tab-${group.replaceAll(" ", "-")}`} aria-controls={`editor-${group.replaceAll(" ", "-")}`} aria-selected={activeGroup === group} tabIndex={activeGroup === group ? 0 : -1} onClick={() => setActiveGroup(group)} onKeyDown={event => { const offset = ["ArrowDown", "ArrowRight"].includes(event.key) ? 1 : ["ArrowUp", "ArrowLeft"].includes(event.key) ? -1 : 0; if (!offset && event.key !== "Home" && event.key !== "End") return; event.preventDefault(); const next = event.key === "Home" ? 0 : event.key === "End" ? groups.length - 1 : (index + offset + groups.length) % groups.length; setActiveGroup(groups[next]); document.getElementById(`tab-${groups[next].replaceAll(" ", "-")}`)?.focus(); }}>{group}{["Contact", "Footer"].includes(group) && <small>Shared</small>}{homeFields.some(field => field.group === group && errors[field.key]) && <span aria-label="Contains errors">!</span>}</button>)}</div><p className={styles.muted}>Homepage content and shared sections have separate drafts and publishing controls.</p></aside>
    <div className={styles.editorBody}>
      <div className={styles.editorToolbar}><div><span className={styles.contentStatus} data-draft={hasDraft || dirty}>{dirty ? "Unsaved changes" : hasDraft ? "Draft" : revision ? "Published" : "Not published"}</span><p>{dirty ? "Save a draft before opening the full-page preview." : hasDraft ? "You’re editing a saved draft." : "Manage your content."}</p></div><div className={styles.toolbarActions}>{!dirty && revision > 0 && <a className={styles.secondaryButton} href="/admin/homepage/preview" target="_blank" rel="noopener noreferrer">Preview page</a>}<button type="submit" name="action" value="draft" className={styles.secondaryButton} disabled={pending || uploading || (!dirty && hasDraft)}>{pending && savingAction === "draft" ? "Saving..." : "Save draft"}</button><button type="submit" name="action" value="publish" className={styles.primaryButton} disabled={pending || uploading || (!dirty && !hasDraft && revision > 0)}>{pending && savingAction === "publish" ? "Publishing..." : "Publish changes"}</button></div></div>
      <p className={styles.editorFeedback} data-error={failed} role={failed ? "alert" : "status"}>{notice}</p>
      {groups.filter(group => group === activeGroup).map(group => <section key={group} id={`editor-${group.replaceAll(" ", "-")}`} role="tabpanel" tabIndex={0} className={styles.editorSection} aria-labelledby={`tab-${group.replaceAll(" ", "-")}`}>
        <div className={styles.editorSectionHeading}><h2 id={`heading-${group.replaceAll(" ", "-")}`}>{group}</h2><span>{group === "SEO" ? "Search & sharing" : "Homepage content"}</span></div>
        {["Contact", "Footer"].includes(group) && <p className={styles.sharedNotice}>{group === "Footer" ? "Published footer changes apply to every public page." : "Published contact changes apply to the homepage and About page. The name and role in the contact card use your published Hero settings."}</p>}
        <div className={styles.editorFields}>{editableFields.filter(field => field.group === group).map(field => <div key={field.key} className={styles.editorField}>
          <label htmlFor={`home-${field.key}`}>{field.label}{field.optional && <span>Optional</span>}</label>
          {field.key === "featuredProjects" ? <ProjectPicker id={`home-${field.key}`} value={content.featuredProjects} disabled={pending || uploading} onChange={featuredProjects => setContent(previous => ({ ...previous, featuredProjects }))} /> : field.key === "seoKeywords" ? <KeywordsInput value={content.seoKeywords} disabled={pending} invalid={Boolean(errors.seoKeywords)} onChange={keywords => setContent(previous => ({ ...previous, seoKeywords: keywords }))} /> : ["portraitMonochrome", "portraitColor", "seoImage"].includes(field.key) ? <><ImageUpload label={field.label} value={String(content[field.key])} disabled={pending || uploading} onBusy={setUploading} onChange={url => setContent(previous => ({ ...previous, [field.key]: url }))} /><details className={styles.imageUrlDetails} open={Boolean(errors[field.key])}><summary>Use an image path or URL</summary><input id={`home-${field.key}`} name={field.key} placeholder={field.key === "seoImage" ? "/images/share.webp or https://…" : "/images/portrait.webp"} value={content[field.key]} maxLength={field.max} disabled={pending || uploading} aria-invalid={Boolean(errors[field.key])} aria-describedby={`help-${field.key}`} onChange={event => setContent({ ...content, [field.key]: event.target.value })} /></details></> : field.multiline ? <textarea id={`home-${field.key}`} name={field.key} placeholder={`Enter ${field.label.toLowerCase()}`} value={content[field.key]} maxLength={field.max} rows={3} disabled={pending} aria-invalid={Boolean(errors[field.key])} aria-describedby={`help-${field.key}`} onChange={event => setContent({ ...content, [field.key]: event.target.value })} /> : <input id={`home-${field.key}`} name={field.key} placeholder={`Enter ${field.label.toLowerCase()}`} value={content[field.key]} maxLength={field.max} disabled={pending} aria-invalid={Boolean(errors[field.key])} aria-describedby={`help-${field.key}`} onChange={event => setContent({ ...content, [field.key]: event.target.value })} />}
          <div id={`help-${field.key}`} className={styles.fieldHelp}><span>{errors[field.key] ? <span className={styles.fieldError}>{errors[field.key]}</span> : field.hint}</span><span>{field.key === "featuredProjects" ? <ProjectPicker id={`home-${field.key}`} value={content.featuredProjects} disabled={pending || uploading} onChange={featuredProjects => setContent(previous => ({ ...previous, featuredProjects }))} /> : field.key === "seoKeywords" ? content.seoKeywords.join(", ").length : content[field.key].length}/{field.max}</span></div>
        </div>)}</div>
        {group === "SEO" && <><fieldset className={styles.indexSettings}><legend>Search visibility</legend>{([{ key: "seoIndex", title: "Search indexing", description: "Allow search engines to list this homepage in results." }, { key: "seoFollow", title: "Follow links", description: "Allow search engines to follow links from this page." }] as const).map(setting => <label className={styles.checkboxCard} key={setting.key}><input name={setting.key} type="checkbox" checked={content[setting.key]} disabled={pending} onChange={event => setContent({ ...content, [setting.key]: event.target.checked })} /><span><strong>{setting.title}</strong><small>{setting.description}</small></span><em>{content[setting.key] ? "Enabled" : "Disabled"}</em></label>)}<p>Local and unconfigured sites remain noindex regardless of these settings.</p></fieldset><div className={styles.searchPreview}><p className={styles.eyebrow}>Search appearance preview</p><span>{content.seoCanonical || process.env.NEXT_PUBLIC_SITE_URL || "https://example.com"}</span><h3>{content.seoTitle}</h3><p>{content.seoDescription}</p></div></>}
      </section>)}
      <div className={styles.editorSave}><div><strong>{dirty ? "You have unsaved changes" : hasDraft ? "Draft saved — not live yet" : revision ? "Your content is published" : "Ready for your first publish"}</strong><p>{updatedAt ? `Last saved: ${new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Karachi" }).format(new Date(updatedAt))} PKT` : "Showing your original homepage content"}</p></div><div className={styles.toolbarActions}><button type="submit" name="action" value="draft" className={styles.secondaryButton} disabled={pending || uploading || (!dirty && hasDraft)}>Save draft</button><button type="submit" name="action" value="publish" className={styles.primaryButton} disabled={pending || uploading || (!dirty && !hasDraft && revision > 0)}>Publish changes</button></div></div>
    </div>
  </form>;
}
