"use client";

import { Suspense, useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { MotionReady } from "@/components/motion/MotionRoot";
import { OpeningCover } from "./OpeningCover";

export function PublicExperience({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  // The blog has no opening cover: an article must be readable at once, also without JavaScript.
  const plain = pathname.startsWith("/admin") || pathname === "/blog" || pathname.startsWith("/blog/");
  const [cover, setCover] = useState<{ title?: string; year?: string } | null>(null);

  useEffect(() => {
    if (plain) return;
    const controller = new AbortController();
    fetch("/api/site/bootstrap", { signal: controller.signal })
      .then(response => {
        if (!response.ok) throw new Error("Unable to prepare pages");
        return response.json();
      })
      .then(setCover)
      .catch(() => { if (!controller.signal.aborted) setCover({}); });
    return () => controller.abort();
  }, [plain]);

  if (plain) return children;
  return <><OpeningCover title={cover?.title} year={cover?.year} loading={!cover} /><div hidden={!cover}><Suspense fallback={null}>{children}<MotionReady /></Suspense></div></>;
}
