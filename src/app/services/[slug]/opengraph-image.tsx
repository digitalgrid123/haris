import { services, servicePath } from "@/config/services";
import { person } from "@/config/site";
import { renderProfileCard } from "@/server/og/card";

export const size = { width: 1200, height: 630 };
export const contentType = "image/jpeg";
export const revalidate = 86400;

type Params = { slug: string };
const find = (slug: string) => services.find((service) => service.slug === slug);

export async function generateImageMetadata({ params }: { params: Params | Promise<Params> }) {
  const service = find((await params).slug);
  return [{ id: "card", size, contentType, alt: service ? `${service.heading}: ${person.fullName}` : person.fullName }];
}

export default async function Image({ params }: { params: Promise<Params> }) {
  const service = find((await params).slug);
  if (!service) return new Response("Not found", { status: 404 });
  return renderProfileCard({
    path: servicePath(service.slug),
    eyebrow: "Freelance services",
    heading: service.name,
    text: service.summary,
    collage: [...service.shots.map((shot) => shot.src), ...service.work.map((work) => work.image)].filter((src, index, all) => src && all.indexOf(src) === index).slice(0, 3),
    chips: service.stack.slice(0, 4),
  });
}
