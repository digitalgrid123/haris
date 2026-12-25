import type { Metadata } from "next";
import type { HomeContent } from "@/config/home-content";
import { person } from "@/config/site";
import { robotsFor, siteName } from "./page-seo";

// The social image comes from app/opengraph-image.tsx, which uses content.seoImage as the portrait.
export function homeMetadata(content: HomeContent, siteUrl: string, configured: boolean): Metadata {
  const title = content.seoOgTitle || content.seoTitle;
  const description = content.seoOgDescription || content.seoDescription;
  const canonical = content.seoCanonical || `${siteUrl}/`;
  return {
    title: { absolute: content.seoTitle },
    description: content.seoDescription,
    keywords: content.seoKeywords.length ? content.seoKeywords : undefined,
    alternates: { canonical },
    robots: robotsFor(configured && content.seoIndex, configured && content.seoFollow),
    openGraph: { type: "profile", locale: "en_US", siteName, url: canonical, title, description, firstName: person.fullName.split(" ")[0], lastName: person.fullName.split(" ").slice(1).join(" ") },
    twitter: { card: "summary_large_image", title, description, ...(content.seoTwitterHandle ? { creator: content.seoTwitterHandle, site: content.seoTwitterHandle } : {}) },
  };
}
