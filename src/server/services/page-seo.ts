import type { Metadata } from "next";
import { person, site } from "@/config/site";

export type PageSEO = { title: string; description: string; keywords: string[]; socialTitle: string; socialDescription: string; image: string; imageAlt: string; index: boolean; follow: boolean };

/** Shared robots rules: allow large image previews and full snippets wherever a page is indexable. */
export function robotsFor(index: boolean, follow: boolean): Metadata["robots"] {
  const rules = { index, follow, "max-image-preview": "large" as const, "max-snippet": -1, "max-video-preview": -1 };
  return { ...rules, googleBot: rules };
}

export const siteName = `${person.fullName} — ${person.jobTitle}`;

// Social images are generated per route by the opengraph-image files (they use seo.image as the picture),
// so no image is set here: the generated 1200 × 630 card always wins and works on LinkedIn, X and Facebook.
export function pageMetadata(seo: PageSEO, path: string): Metadata {
  const title = seo.socialTitle || seo.title;
  const description = seo.socialDescription || seo.description;
  return {
    title: { absolute: seo.title },
    description: seo.description,
    keywords: seo.keywords.length ? seo.keywords : undefined,
    alternates: { canonical: path },
    robots: robotsFor(site.isConfigured && seo.index, site.isConfigured && seo.follow),
    openGraph: { type: "website", locale: "en_US", siteName, url: path, title, description },
    twitter: { card: "summary_large_image", title, description },
  };
}
