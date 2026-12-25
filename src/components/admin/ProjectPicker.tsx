"use client";

import { useEffect, useRef, useState } from "react";
import { DragHandle, DeleteItemButton } from "./ItemControls";
import { useProjectCatalog } from "./useProjectCatalog";
import styles from "@/app/admin/admin.module.css";

export function ProjectPicker({ id, value, disabled, onChange }: { id: string; value: string; disabled: boolean; onChange: (value: string) => void }) {
  const workProjects = useProjectCatalog();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const startAtEnd = useRef(false);
  const [selected, setSelected] = useState("");
  const ids = value ? value.split(",") : [];
  const available = workProjects.filter(project => !ids.includes(project.id));
  const choice = available.some(project => project.id === selected) ? selected : available[0]?.id || "";
  const current = available.find(project => project.id === choice);
  useEffect(() => {
    if (!open || disabled) return;
    const options = menu.current?.querySelectorAll<HTMLButtonElement>("[role=option]");
    const active = startAtEnd.current ? options?.[options.length - 1] : menu.current?.querySelector<HTMLButtonElement>('[aria-selected="true"]');
    active?.focus();
    const closeOutside = (event: PointerEvent) => { if (!root.current?.contains(event.target as Node)) setOpen(false); };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [open, disabled]);
  function move(index: number, target: number) {
    const next = [...ids];
    next.splice(target, 0, next.splice(index, 1)[0]);
    onChange(next.join(","));
  }
  return <div>
    <div className={styles.projectPickerEntry}>
      <div ref={root} className={styles.projectDropdown} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}>
        <button ref={trigger} id={id} type="button" className={styles.projectDropdownTrigger} disabled={disabled || !available.length} aria-haspopup="listbox" aria-expanded={open && !disabled} aria-controls={`${id}-options`} onClick={() => { startAtEnd.current = false; setOpen(previous => !previous); }} onKeyDown={event => { if (event.key === "ArrowDown" || event.key === "ArrowUp") { event.preventDefault(); startAtEnd.current = event.key === "ArrowUp"; setOpen(true); } }}><span><strong>{current?.name || (workProjects.length ? "All projects added" : "No projects yet")}</strong><small>{current?.category || (workProjects.length ? "Remove a project below to select it again" : "Create and publish your first project in Projects")}</small></span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></button>
        {open && !disabled && <div ref={menu} id={`${id}-options`} className={styles.projectDropdownMenu} role="listbox" aria-label="Available projects" onKeyDown={event => {
          const options = Array.from(menu.current?.querySelectorAll<HTMLButtonElement>("[role=option]") || []);
          const index = options.indexOf(document.activeElement as HTMLButtonElement);
          if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
            event.preventDefault();
            const next = event.key === "Home" ? 0 : event.key === "End" ? options.length - 1 : (index + (event.key === "ArrowDown" ? 1 : -1) + options.length) % options.length;
            options[next]?.focus();
          } else if (event.key === "Escape") { event.preventDefault(); setOpen(false); trigger.current?.focus(); }
        }}>{available.map(project => <button key={project.id} type="button" role="option" aria-selected={project.id === choice} tabIndex={-1} className={styles.projectDropdownOption} onClick={() => { setSelected(project.id); setOpen(false); trigger.current?.focus(); }}><span><strong>{project.name}</strong><small>{project.category}</small></span>{project.id === choice && <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12 4 4L19 6" /></svg>}</button>)}</div>}
      </div>
      <button type="button" className={styles.secondaryButton} disabled={disabled || !choice} onClick={() => { onChange([...ids, choice].join(",")); setOpen(false); }}>Add project</button>
    </div>
    <ol className={styles.projectSelection}>{ids.map((projectId, index) => {
      const name = workProjects.find(project => project.id === projectId)?.name || projectId;
      return <li key={projectId} data-sort-row><DragHandle label={name} index={index} count={ids.length} disabled={disabled} onMove={move} /><strong>{index + 1}. {name}</strong><DeleteItemButton label={name} disabled={disabled} onClick={() => onChange(ids.filter(item => item !== projectId).join(","))} /></li>;
    })}</ol>
    {!ids.length && <p>No projects selected.</p>}
    <p className={styles.keywordHint}>Project visibility is managed in Projects. Disabled projects stay hidden across the website, even when selected here.</p>
  </div>;
}
