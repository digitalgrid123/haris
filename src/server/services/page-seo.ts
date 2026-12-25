import type { Metadata } from "next";
import { site } from "@/config/site";

export type PageSEO = { title: string; description: string; keywords: string[]; socialTitle: string; socialDescription: string; image: string; imageAlt: string; index: boolean; follow: boolean };
export function pageMetadata(seo: PageSEO, path: string): Metadata {
  const title = seo.socialTitle || seo.title;
  const description = seo.socialDescription || seo.description;
  const images = seo.image ? [{ url: new URL(seo.image, site.url).href, alt: seo.imageAlt || title }] : [];
  return { title: { absolute: seo.title }, description: seo.description, keywords: seo.keywords, alternates: { canonical: path }, robots: { index: site.isConfigured && seo.index, follow: site.isConfigured && seo.follow }, openGraph: { title, description, url: path, type: "website", images }, twitter: { card: images.length ? "summary_large_image" : "summary", title, description, images } };
}
