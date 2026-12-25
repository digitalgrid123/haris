"use client";

import { useEffect, useState } from "react";
import { workProjects } from "@/config/work";

export function useProjectCatalog() {
  const [projects, setProjects] = useState<{ id: string; name: string; category: string }[]>([...workProjects]);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/admin/projects", { signal: controller.signal })
      .then(response => { if (!response.ok) throw Error("Project catalog unavailable"); return response.json(); })
      .then(setProjects)
      .catch(() => {});
    return () => controller.abort();
  }, []);
  return projects;
}
