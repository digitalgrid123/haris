import { renderProfileCard } from "@/server/og/card";
import { getPageContent } from "@/server/services/page-content";

export const alt = "Photos by Muhammad Haris";
export const size = { width: 1200, height: 630 };
export const contentType = "image/jpeg";
export const revalidate = 3600;

export default async function Image() {
  const content = await getPageContent("photos").catch(() => null);
  const photos = (content?.items || []).filter((item) => item.src && !item.placeholder).map((item) => item.src);
  return renderProfileCard({
    path: "/photos",
    eyebrow: "Photos",
    heading: content?.title || "My Photos",
    text: (content?.caption || "Moments worth keeping").replace(/^\[\s*|\s*\]$/g, ""),
    ...(photos.length ? { collage: photos } : { image: content?.seo.image || content?.mascot || "/images/haris-photos-mascot.webp", imageFit: "contain" as const }),
    chips: [],
  });
}
