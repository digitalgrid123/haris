import type { Metadata } from "next";
import type { HomeContent } from "@/config/home-content";

export function homeMetadata(content: HomeContent, siteUrl: string, configured: boolean): Metadata {
  const title = content.seoOgTitle || content.seoTitle;
  const description = content.seoOgDescription || content.seoDescription;
  const canonical = content.seoCanonical || `${siteUrl}/`;
  const image = content.seoImage ? { url: new URL(content.seoImage, siteUrl).href, alt: content.seoImageAlt || content.seoTitle } : undefined;
  return {
    title: { absolute: content.seoTitle },
    description: content.seoDescription,
    keywords: content.seoKeywords.length ? content.seoKeywords : undefined,
    alternates: { canonical },
    robots: { index: configured && content.seoIndex, follow: configured && content.seoFollow },
    openGraph: { type: "website", locale: "en_US", url: canonical, siteName: `${content.name} — Portfolio`, title, description, images: image ? [image] : [] },
    twitter: { card: image ? "summary_large_image" : "summary", title, description, images: image ? [image] : [], ...(content.seoTwitterHandle ? { creator: content.seoTwitterHandle } : {}) },
  };
}
