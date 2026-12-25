"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { workGroupSlug as slug } from "@/config/work";
import styles from "./SelectedWork.module.css";

/** Category tabs for the Work page. Cards stay mounted and are hidden with the `hidden` attribute,
 *  so scroll animations and server-rendered markup are untouched. The active tab is kept in ?category=. */
export function WorkFilter({ groups, counts, total, children }: { groups: string[]; counts: Record<string, number>; total: number; children: ReactNode }) {
  const list = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState("all");

  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get("category");
    if (requested && groups.some((group) => slug(group) === requested)) setActive(requested);
  }, [groups]);

  useEffect(() => {
    list.current?.querySelectorAll<HTMLElement>("[data-group]").forEach((card) => {
      card.hidden = active !== "all" && card.dataset.group !== active;
    });
  }, [active]);

  function choose(next: string) {
    setActive(next);
    const url = new URL(window.location.href);
    if (next === "all") url.searchParams.delete("category"); else url.searchParams.set("category", next);
    window.history.replaceState(null, "", url);
  }

  const tabs = [{ id: "all", label: "All work", count: total }, ...groups.map((group) => ({ id: slug(group), label: group, count: counts[group] }))];
  return (
    <>
      <div className={styles.filter} role="tablist" aria-label="Filter projects by category">
        {tabs.map((tab) => (
          <button key={tab.id} type="button" role="tab" aria-selected={active === tab.id} aria-controls="work-projects" className={styles.filterTab} onClick={() => choose(tab.id)}>
            {tab.label}<span className={styles.filterCount}>{tab.count}</span>
          </button>
        ))}
      </div>
      <div ref={list} id="work-projects" role="tabpanel">{children}</div>
    </>
  );
}
