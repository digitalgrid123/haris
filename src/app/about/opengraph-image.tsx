import { renderProfileCard } from "@/server/og/card";
import { getPageContent } from "@/server/services/page-content";
import { person } from "@/config/site";

export const alt = "About Muhammad Haris, Software Engineer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/jpeg";
export const revalidate = 3600;

export default async function Image() {
  const content = await getPageContent("about").catch(() => null);
  return renderProfileCard({
    path: "/about",
    eyebrow: "About",
    heading: (content?.title || "Hi, I'm Haris").replace(/!$/, ""),
    text: content?.lead || "I build web experiences that feel simple and work well.",
    image: content?.seo.image || content?.portrait || person.image,
  });
}
