export type WorkProject = { id: string; logo?: string; liveUrl?: string; codeUrl?: string; group?: string; slug?: string; kind: "dashboard" | "website" | "store" | "mobile"; name: string; category: string; title: string; description: string; tags: readonly string[]; disciplines: string; detail: string };

export type ProjectContent = WorkProject & { enabled: boolean; images: { src: string; alt: string; caption: string }[]; seo: { title: string; description: string; keywords: string[]; socialTitle: string; socialDescription: string; image: string; imageAlt: string; index: boolean; follow: boolean } };

export const workProjects: WorkProject[] = [];

/** Preferred order of Work page tabs. Groups not listed here are shown after these, in the order they appear. */
export const workGroupOrder = ["Web Apps & SaaS", "Websites", "Shopify & E-commerce", "Browser Extensions", "Backend"];
export const workGroupSlug = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
