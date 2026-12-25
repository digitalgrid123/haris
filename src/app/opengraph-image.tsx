import { renderProfileCard } from "@/server/og/card";
import { getHomeContent } from "@/server/services/home-content";
import { person } from "@/config/site";

export const alt = "Muhammad Haris, Software Engineer in Lahore";
export const size = { width: 1200, height: 630 };
export const contentType = "image/jpeg";
export const revalidate = 3600;

export default async function Image() {
  const content = await getHomeContent();
  return renderProfileCard({
    path: "/",
    eyebrow: `${content.role} · ${person.locality}`,
    heading: person.fullName,
    text: content.heroDescription,
    image: content.seoImage || content.portraitColor || person.image,
  });
}
