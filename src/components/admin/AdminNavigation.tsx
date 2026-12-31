"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "@/app/admin/admin.module.css";
import { AdminIcon, type IconName } from "./AdminIcon";

export function AdminNavigation({ id, onNavigate }: { id?: string; onNavigate?: () => void }) {
  const pathname = usePathname();
  if (["/admin/login", "/admin/forgot", "/admin/reset"].includes(pathname)) return null;
  const links: { href: string; label: string; icon: IconName }[] = [
    { href: "/admin", label: "Inbox", icon: "inbox" },
    { href: "/admin/analytics", label: "Analytics", icon: "analytics" },
    { href: "/admin/homepage", label: "Homepage & SEO", icon: "home" },
    { href: "/admin/shared", label: "Shared sections", icon: "shared" },
    { href: "/admin/pages/about", label: "About", icon: "about" },
    { href: "/admin/pages/resume", label: "Resume", icon: "resume" },
    { href: "/admin/pages/photos", label: "Photos", icon: "photos" },
    { href: "/admin/pages/work", label: "Work", icon: "work" },
    { href: "/admin/pages/projects", label: "Projects", icon: "projects" },
    { href: "/admin/blog", label: "Blog", icon: "blog" },
    { href: "/admin/monitoring", label: "Monitoring", icon: "monitoring" },
  ];
  return <nav id={id} className={styles.sideNavigation} aria-label="Admin sections">{links.map(link=><Link key={link.href} href={link.href} title={link.label} aria-label={link.label} aria-current={(link.href==='/admin'?pathname==='/admin':pathname.startsWith(link.href))?'page':undefined} onClick={onNavigate}><AdminIcon name={link.icon}/><span>{link.label}</span></Link>)}</nav>;
}
