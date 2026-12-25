export function referencesProject(value: unknown, ids: ReadonlySet<string>): boolean {
  if (!value || typeof value !== "object") return false;
  if (Array.isArray(value)) return value.some(item => referencesProject(item, ids));
  return Object.entries(value).some(([key, entry]) => {
    if (key === "projectId" && typeof entry === "string") return ids.has(entry);
    if (key === "featuredProjects" && typeof entry === "string") return entry.split(",").some(id => ids.has(id.trim()));
    return referencesProject(entry, ids);
  });
}
