import { PhotosView } from "@/components/pages/PhotosView";
import { getPageContent } from "@/server/services/page-content";
import { pageMetadata } from "@/server/services/page-seo";
import { JsonLd, breadcrumbNode, webPageNode } from "@/server/seo/structured-data";

export const revalidate = 300;
export async function generateMetadata() { return pageMetadata((await getPageContent("photos")).seo, "/photos"); }
export default async function Page() {
  const content = await getPageContent("photos");
  return (
    <>
      <JsonLd nodes={[webPageNode("CollectionPage", "/photos", content.seo.title, content.seo.description), breadcrumbNode([{ name: "Photos", path: "/photos" }])]} />
      <PhotosView content={content} />
    </>
  );
}
