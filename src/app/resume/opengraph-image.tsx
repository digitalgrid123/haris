import { renderProfileCard } from "@/server/og/card";
import { getPageContent } from "@/server/services/page-content";
import { person, site } from "@/config/site";

export const alt = "Resume of Muhammad Haris, Software Engineer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/jpeg";
export const revalidate = 3600;

export default async function Image() {
  const content = await getPageContent("resume").catch(() => null);
  return renderProfileCard({
    path: "/resume",
    eyebrow: `Resume · ${content?.experience || site.experienceLabel}`,
    heading: content?.name || person.fullName,
    text: `${content?.role || person.jobTitle} at ${person.worksFor}. Before that, frontend developer at M2Logix and Sinecure.`,
    image: content?.seo.image || content?.portrait || person.image,
  });
}
