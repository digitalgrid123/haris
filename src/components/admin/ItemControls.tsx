"use client";

import { useId, useRef, useState, type PointerEvent } from "react";
import styles from "@/app/admin/admin.module.css";

export function DeleteItemButton({ label, disabled, onClick }: { label: string; disabled: boolean; onClick: () => void }) {
  return <button type="button" className={styles.deleteItemIcon} aria-label={`Delete ${label}`} title={`Delete ${label}`} disabled={disabled} onClick={onClick}><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 6h18M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M5 6l1 14a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1l1-14M10 10v7M14 10v7" /></svg></button>;
}

export function DragHandle({ label, index, count, disabled, onMove }: { label: string; index: number; count: number; disabled: boolean; onMove: (from: number, to: number) => void }) {
  const hint = useId();
  const drag = useRef<{ row: HTMLElement; rows: HTMLElement[]; target: number; start: number } | null>(null);
  const [announcement, setAnnouncement] = useState("");
  function finish(event: PointerEvent<HTMLButtonElement>, cancel = false) {
    const active = drag.current;
    if (!active) return;
    drag.current = null;
    active.rows.forEach(row => { delete row.dataset.dropTarget; });
    delete active.row.dataset.dragging;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    if (!cancel && active.target !== index) { onMove(index, active.target); setAnnouncement(`${label} moved to position ${active.target + 1} of ${count}.`); }
  }
  return <><button type="button" className={styles.dragHandle} disabled={disabled || count < 2} aria-label={`Reorder ${label}`} aria-describedby={hint} title="Drag to reorder. Use arrow keys when focused." onPointerDown={event => {
    if (event.button !== 0 || disabled) return;
    const row = event.currentTarget.closest<HTMLElement>("[data-sort-row]");
    if (!row?.parentElement) return;
    const rows = Array.from(row.parentElement.children).filter((element): element is HTMLElement => element instanceof HTMLElement && element.hasAttribute("data-sort-row"));
    drag.current = { row, rows, target: index, start: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
    event.currentTarget.focus();
  }} onPointerMove={event => {
    const active = drag.current;
    if (!active || Math.abs(event.clientY - active.start) < 5) return;
    active.row.dataset.dragging = "true";
    const target = active.rows.reduce((best, row, position) => {
      const bounds = row.getBoundingClientRect();
      const current = active.rows[best].getBoundingClientRect();
      return Math.abs(event.clientY - (bounds.top + bounds.height / 2)) < Math.abs(event.clientY - (current.top + current.height / 2)) ? position : best;
    }, 0);
    active.target = target;
    active.rows.forEach((row, position) => { if (position === target && target !== index) row.dataset.dropTarget = target < index ? "before" : "after"; else delete row.dataset.dropTarget; });
    if (event.clientY < 80) window.scrollBy(0, -18);
    else if (event.clientY > window.innerHeight - 80) window.scrollBy(0, 18);
  }} onPointerUp={event => finish(event)} onPointerCancel={event => finish(event, true)} onLostPointerCapture={event => finish(event, true)} onKeyDown={event => {
    if (event.key === "Escape" && drag.current) { const active = drag.current; active.rows.forEach(row => { delete row.dataset.dropTarget; }); delete active.row.dataset.dragging; drag.current = null; return; }
    if (!["ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const target = event.key === "Home" ? 0 : event.key === "End" ? count - 1 : index + (event.key === "ArrowUp" ? -1 : 1);
    if (target >= 0 && target < count && target !== index) { const parent = event.currentTarget.closest("[data-sort-row]")?.parentElement; onMove(index, target); requestAnimationFrame(() => { const rows = Array.from(parent?.children || []).filter(row => row.hasAttribute("data-sort-row")); rows[target]?.querySelector<HTMLButtonElement>('button[aria-label^="Reorder"]')?.focus(); }); setAnnouncement(`${label} moved to position ${target + 1} of ${count}.`); }
  }}><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">{[5, 12, 19].flatMap(y => [8, 16].map(x => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.6" />))}</svg></button><span id={hint} className={styles.visuallyHidden}>Drag up or down, or use Up and Down arrow keys to reorder.</span><span className={styles.visuallyHidden} role="status">{announcement}</span></>;
}
