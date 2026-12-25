"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import styles from "./template.module.css";

export default function Template({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return children;
  return <div className={styles.transition}>{children}</div>;
}
