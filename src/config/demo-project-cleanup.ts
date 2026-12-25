export const demoProjectIds = new Set(["orbit", "studio", "careboard", "supply", "canvas", "ledger", "table", "launchpad"]);

// Apply to both published content and saved drafts, preserving custom projects.
export function removeDemoProjects(value: unknown): unknown {
  if (Array.isArray(value)) return value
    .filter(item => !item || typeof item !== "object" || !demoProjectIds.has(item.id) && !demoProjectIds.has(item.projectId))
    .map(removeDemoProjects);
  if (!value || typeof value !== "object") return value;
  return Object.fromEntries(Object.entries(value).map(([key, entry]) => {
    if (key === "featuredProjects" && typeof entry === "string") return [key, entry.split(",").map(id => id.trim()).filter(id => id && !demoProjectIds.has(id)).join(",")];
    if (key === "workDescription" && entry === "Concept projects for now. Real case studies will follow.") return [key, "Projects and case studies will be shared here."];
    if (key === "workButton" && entry === "Explore all concepts") return [key, "View all work"];
    return [key, removeDemoProjects(entry)];
  }));
}
