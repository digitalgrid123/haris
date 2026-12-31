"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { AdminIcon } from "./AdminIcon";
import { AdminLogout } from "./AdminLogout";
import { AdminNavigation } from "./AdminNavigation";
import styles from "@/app/admin/admin.module.css";

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [open, setOpen] = useState(false);
  const drawerRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 761px)");
    const closeOnDesktop = () => { if (desktop.matches) setOpen(false); };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);
  useEffect(() => {
    if (!open) return;
    const drawer = drawerRef.current;
    const trigger = triggerRef.current;
    const previous = document.body.style.overflow;
    drawer?.showModal();
    document.body.style.overflow = "hidden";
    return () => { drawer?.close(); document.body.style.overflow = previous; trigger?.focus(); };
  }, [open]);
  if (pathname.endsWith("/preview")) return <div className={styles.previewFrame}>{children}</div>;
  if (["/admin/login", "/admin/forgot", "/admin/reset"].includes(pathname)) return <main className={styles.shell}><header className={styles.header}><Link className={styles.brand} href="/">haris<span>.</span></Link><span className={styles.privateLabel}>Private workspace</span><Link className={styles.backLink} href="/">View portfolio ↗</Link></header>{children}</main>;
  return <div className={styles.dashboardFrame} data-collapsed={collapsed}>
    <aside className={styles.dashboardSidebar} aria-label="Workspace sidebar">
      <div className={styles.sidebarBrand}><Link href="/admin" className={styles.brand} aria-label="Haris workspace">{collapsed ? "h" : "haris"}<span>.</span></Link><button type="button" className={styles.iconButton} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} aria-expanded={!collapsed} aria-controls="desktop-admin-navigation" onClick={() => setCollapsed(!collapsed)}><AdminIcon name="collapse" size={18} /></button></div>
      <p className={styles.sidebarEyebrow}>Workspace</p><AdminNavigation id="desktop-admin-navigation" />
      <div className={styles.sidebarFoot}><span className={styles.liveDot} /><span>Personal portfolio<br /><small>Your creative corner.</small></span></div>
    </aside>
    <div className={styles.dashboardContent}>
      <header className={styles.dashboardTopbar}><div><button ref={triggerRef} type="button" className={`${styles.iconButton} ${styles.mobileMenuButton}`} aria-label="Open navigation" aria-expanded={open} aria-controls="mobile-admin-navigation" onClick={() => setOpen(true)}><AdminIcon name="menu" /></button><span className={styles.breadcrumb}>Workspace <span>/</span> <strong>{pathname.startsWith("/admin/pages/") ? pathname.split("/")[3] : pathname.startsWith("/admin/analytics") ? "Analytics" : pathname.startsWith("/admin/blog") ? "Blog" : pathname.startsWith("/admin/monitoring") ? "Monitoring" : pathname.startsWith("/admin/shared") ? "Shared sections" : pathname.startsWith("/admin/homepage") ? "Homepage editor" : "Inbox"}</strong></span></div><div><Link href="/" target="_blank" rel="noopener noreferrer" className={styles.backLink}>View site ↗</Link><AdminLogout /></div></header>
      <main className={`${styles.shell} ${styles.dashboardMain}`}>{children}</main>
    </div>
    <dialog ref={drawerRef} className={styles.sidebarDrawer} aria-label="Workspace navigation" onCancel={event => { event.preventDefault(); setOpen(false); }}><div className={styles.drawerHeading}><span className={styles.brand}>haris<span>.</span></span><button type="button" className={styles.secondaryButton} onClick={() => setOpen(false)}>Close</button></div><AdminNavigation id="mobile-admin-navigation" onNavigate={() => setOpen(false)} /></dialog>
  </div>;
}
