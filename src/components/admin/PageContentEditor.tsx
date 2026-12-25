"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { pageSchemas, validatePageContent, type Field, type PageKey } from "@/config/page-cms";
import { useProjectCatalog } from "./useProjectCatalog";
import { DragHandle, DeleteItemButton } from "./ItemControls";
import { ProjectPicker } from "./ProjectPicker";
import { ImageUpload } from "./ImageUpload";
import { connectionMessage } from "@/components/ui/request-feedback";
import styles from "@/app/admin/admin.module.css";
import { AdminIcon } from "./AdminIcon";

function Tags({ value, onChange, id, disabled }: { value: string[]; onChange: (tags: string[]) => void; id: string; disabled: boolean }) {
  const [entry, setEntry] = useState("");
  const [error, setError] = useState("");
  function add() { const next = [...new Set([...value, ...entry.split(",").map(item => item.trim()).filter(Boolean)])]; if (next.length <= 20 && next.every(item => item.length <= 60)) { onChange(next); setEntry(""); setError(""); } else setError("Use at most 20 tags of 60 characters each."); }
  return <><div className={styles.keywordEntry}><input id={id} value={entry} maxLength={400} disabled={disabled} placeholder="Type a tag and add" onChange={event => setEntry(event.target.value)} onKeyDown={event => { if (event.key === "Enter") { event.preventDefault(); add(); } }} /><button type="button" className={styles.secondaryButton} disabled={disabled || !entry.trim()} onClick={add}>Add</button></div><ul className={styles.keywordTags}>{value.map(tag => <li key={tag}>{tag}<button type="button" disabled={disabled} aria-label={`Remove ${tag}`} onClick={() => onChange(value.filter(item => item !== tag))}>×</button></li>)}</ul>{error && <p className={styles.fieldError} role="alert">{error}</p>}</>;
}

function Fields({ fields, value, onChange, prefix = "", errors, disabled, onBusy, removeItem }: { removeItem?: () => void; fields: Field[]; value: Record<string, unknown>; onChange: (value: Record<string, unknown>) => void; prefix?: string; errors: Record<string, string>; disabled: boolean; onBusy: (busy: boolean) => void }) {
  return <div className={styles.editorFields}>{fields.map(field => {
    const path = prefix ? `${prefix}.${field.key}` : field.key;
    const id = `cms-${path}`;
    const current = value[field.key];
    const update = (next: unknown) => onChange({ ...value, [field.key]: next });
    if (field.key === "enabled" && typeof value.projectId === "string" && value.projectId) return <div key={path} className={styles.editorField}><p>Project visibility is shared across the website.</p><a className={styles.secondaryButton} href="/admin/pages/projects" target="_blank" rel="noopener noreferrer">Manage project visibility</a></div>;
    if (field.type === "object") return <fieldset key={path} className={styles.cmsGroup}><legend>{field.label}</legend><Fields fields={field.fields || []} value={current as Record<string, unknown>} onChange={update} prefix={path} errors={errors} disabled={disabled} onBusy={onBusy} /></fieldset>;
    if (field.type === "list") {
      const items = current as Record<string, unknown>[];
      const editable = !field.fields?.some(child => child.readonly);
      const isProjects = field.fields?.some(child => child.key === "id");
      const isGallery = field.key === "items" && field.fields?.some(child => child.key === "src") && field.fields?.some(child => child.key === "alt");
      const addItem = () => {
        const item = structuredClone(field.initial) as Record<string, unknown>;
        if ("id" in item) item.id = `project-${crypto.randomUUID().slice(0, 8)}`;
        update([...items, item]);
        requestAnimationFrame(() => {
          const input = document.getElementById(`cms-${path}.${items.length}.${isGallery ? "src" : "name"}`);
          const details = input?.closest("details");
          if (details) details.open = true;
          input?.focus();
        });
      };
      if (isGallery && items.length === 0) return <section key={path} id={id} className={styles.libraryEmpty} aria-labelledby={`${id}-title`}>
        <span className={styles.libraryEmptyIcon}><AdminIcon name="photos" size={28} /></span>
        <p className={styles.eyebrow}>Your photo gallery</p>
        <h2 id={`${id}-title`}>Every gallery starts with one photo.</h2>
        <p>Add a moment, a place, or something worth remembering.</p>
        <button type="button" className={styles.primaryButton} disabled={disabled} onClick={addItem}><span aria-hidden="true">+</span> Add your first photo</button>
        <small>Start with a draft. Publish when you’re ready.</small>
        {errors[path] && <p role="alert" className={styles.fieldError}>{errors[path]}</p>}
      </section>;
      if (isProjects && items.length === 0) return <div key={path} id={id} tabIndex={-1} className={styles.libraryEmpty} aria-labelledby={`${id}-title`}><span className={styles.libraryEmptyIcon}><AdminIcon name="projects" size={28} /></span><p className={styles.eyebrow}>Your project library</p><h2 id={`${id}-title`}>Make room for your best work.</h2><p>Add your first project with a story, screenshots, and the details that make it yours.</p><button type="button" className={styles.primaryButton} disabled={disabled} onClick={addItem}><span aria-hidden="true">+</span> Add your first project</button><small>Start with a draft. Publish when you’re ready.</small>{errors[path] && <p role="alert" className={styles.fieldError}>{errors[path]}</p>}</div>;
      return <fieldset key={path} className={styles.cmsGroup} id={id} tabIndex={-1}><legend>{field.label}</legend>{items.length === 0 && <p>No items added.</p>}{items.map((item, index) => {
        const title = String(item.name || item.title || item.alt || item.caption || item.album || "Untitled item");
        const remove = () => update(items.filter((_, i) => i !== index));
        const canRemove = items.length > (field.min || 0) && (editable || index >= (field.min || 0));
        const move = (from: number, to: number) => { const next = [...items]; next.splice(to, 0, next.splice(from, 1)[0]); update(next); };
        return <div key={index} className={styles.cmsListRow} data-sort-row><details className={styles.cmsItem}><summary><span className={styles.disclosureNumber}>{index + 1}</span><span className={styles.disclosureTitle}>{title}{item.enabled === false && <small>Hidden from website</small>}{item.album ? <small>{String(item.album)}</small> : null}</span><span className={styles.disclosureHint} aria-hidden="true" /></summary><Fields fields={field.fields || []} value={item} onChange={next => update(items.map((entry, i) => i === index ? next : entry))} prefix={`${path}.${index}`} errors={errors} disabled={disabled} onBusy={onBusy} removeItem={canRemove ? remove : undefined} /></details>{(editable || canRemove) && <div className={styles.cmsRowActions}>{editable && <DragHandle label={title} index={index} count={items.length} disabled={disabled} onMove={move} />}{canRemove && <DeleteItemButton label={title} disabled={disabled} onClick={remove} />}</div>}</div>;
      })}{field.initial && items.length < (field.max || 40) ? <button type="button" className={styles.secondaryButton} disabled={disabled} onClick={addItem}>{isProjects ? "Add project" : "Add item"}</button> : null}{errors[path] && <p role="alert" className={styles.fieldError}>{errors[path]}</p>}</fieldset>;
    }
    return <div key={path} className={styles.editorField}><label htmlFor={id}>{field.label}{field.optional && <span>Optional</span>}</label>{field.type === "projects" ? <ProjectPicker id={id} value={String(current)} onChange={update} disabled={disabled} /> : field.type === "tags" ? <Tags value={current as string[]} onChange={update} id={id} disabled={disabled} /> : field.type === "image" ? <><ImageUpload onRemove={field.key === "src" ? removeItem : undefined} label={field.label} value={String(current)} disabled={disabled} onBusy={onBusy} onChange={(url, dimensions) => onChange({ ...value, [field.key]: url, ...(dimensions && "width" in value && "height" in value ? dimensions : {}) })} /><input id={id} value={String(current)} maxLength={500} disabled={disabled} placeholder="/images/... or uploaded image path" onChange={event => update(event.target.value)} /></> : field.type === "boolean" ? <div className={styles.indexSettings}><label className={styles.checkboxCard}><input id={id} type="checkbox" checked={current === true} disabled={disabled} onChange={event => update(event.target.checked)} /><span><strong>{current ? "Enabled" : "Disabled"}</strong><small>{field.key === "enabled" ? "Hide this item without deleting its content. Project visibility applies across the site after publishing." : field.key === "index" ? "Controls search engine indexing. This does not hide the page." : field.key === "follow" ? "Controls whether search engines may follow links on this page." : "Change this setting for this item."}</small></span></label></div> : field.type === "textarea" ? <textarea id={id} value={String(current)} rows={4} maxLength={field.max} disabled={disabled} aria-invalid={Boolean(errors[path])} onChange={event => update(event.target.value)} /> : <input id={id} value={String(current)} type={field.type === "number" ? "number" : "text"} min={field.min} max={field.max} maxLength={field.max} disabled={disabled || field.readonly} aria-invalid={Boolean(errors[path])} onChange={event => update(field.type === "number" ? Number(event.target.value) : event.target.value)} />}{errors[path] && <p className={styles.fieldError} role="alert">{errors[path]}</p>}</div>;
  })}</div>;
}

export function PageContentEditor({ pageKey, initial, initialRevision, initialHasDraft }: { pageKey: PageKey; initial: unknown; initialRevision: number; initialHasDraft: boolean }) {
  const router = useRouter();
  const projects = useProjectCatalog();
  const [value, setValue] = useState(initial as Record<string, unknown>);
  const [baseline, setBaseline] = useState(JSON.stringify(initial));
  const [revision, setRevision] = useState(initialRevision);
  const [hasDraft, setHasDraft] = useState(initialHasDraft);
  const [pending, setPending] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState("");
  const dirty = JSON.stringify(value) !== baseline;
  useEffect(() => { if (!dirty) return; const warn = (event: BeforeUnloadEvent) => event.preventDefault(); window.addEventListener("beforeunload", warn); return () => window.removeEventListener("beforeunload", warn); }, [dirty]);
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (pending || uploading) return;
    const action = ((event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement)?.value === "draft" ? "draft" : "publish";
    const parsed = validatePageContent(pageKey, value, projects.map(project => project.id));
    if (!parsed.ok) { setErrors(parsed.errors); setNotice(parsed.errors.form || "Check the highlighted fields."); requestAnimationFrame(() => { const target = document.getElementById(`cms-${Object.keys(parsed.errors)[0]}`); let parent = target?.parentElement; while (parent) { if (parent instanceof HTMLDetailsElement) parent.open = true; parent = parent.parentElement; } target?.focus(); target?.scrollIntoView({ block: "center" }); }); return; }
    setPending(true); setErrors({}); setNotice("");
    try {
      const response = await fetch(`/api/admin/pages/${pageKey}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ content: parsed.value, action, revision }), signal: AbortSignal.timeout(20000) });
      if (response.status === 401) { router.replace("/admin/login"); return; }
      const result = await response.json().catch(() => null);
      if (!result || typeof result.message !== "string") { setNotice("The server returned an unexpected response. Your edits are still here; try again."); return; }
      setNotice(result.message || "Please try again.");
      if (!response.ok) { setErrors(result.errors || {}); return; }
      if (!Number.isSafeInteger(result.revision) || !validatePageContent(pageKey, result.content, projects.map(project => project.id)).ok) { setNotice("The saved response could not be verified. Reload the editor before trying again."); return; }
      setValue(result.content); setBaseline(JSON.stringify(result.content)); setRevision(result.revision); setHasDraft(result.hasDraft);
    } catch (error) { setNotice(connectionMessage(error, "Saving")); }
    finally { setPending(false); }
  }
  return <form className={styles.cmsEditor} onSubmit={save} noValidate aria-busy={pending}><div className={styles.editorToolbar}><span className={styles.contentStatus} data-draft={hasDraft || dirty}>{dirty ? "Unsaved changes" : hasDraft ? "Draft" : "Published content"}</span><div className={styles.toolbarActions}>{revision > 0 && !dirty && <a className={styles.secondaryButton} href={`/admin/pages/${pageKey}/preview`} target="_blank" rel="noopener noreferrer">Preview saved page</a>}<button name="action" value="draft" className={styles.secondaryButton} disabled={pending || uploading}>Save draft</button><button name="action" value="publish" className={styles.primaryButton} disabled={pending || uploading}>Publish changes</button></div></div><p className={styles.editorFeedback} role="status">{notice}</p><section className={styles.editorSection}><Fields fields={pageSchemas[pageKey]} value={value} onChange={setValue} errors={errors} disabled={pending || uploading} onBusy={setUploading} /></section></form>;
}
