import { AboutView } from "@/components/pages/AboutView";
import { getPageContent } from "@/server/services/page-content";
import { getHomeContent } from "@/server/services/home-content";
import { pageMetadata } from "@/server/services/page-seo";
import { JsonLd, breadcrumbNode, personId, personNode, webPageNode } from "@/server/seo/structured-data";

export const revalidate = 300;
export async function generateMetadata() { return pageMetadata((await getPageContent("about")).seo, "/about"); }
export default async function Page() {
  const [content, shared] = await Promise.all([getPageContent("about"), getHomeContent()]);
  return (
    <>
      <JsonLd nodes={[personNode(shared), webPageNode("AboutPage", "/about", content.seo.title, content.seo.description, { mainEntity: { "@id": personId() } }), breadcrumbNode([{ name: "About", path: "/about" }])]} />
      <AboutView content={content} />
    </>
  );
}
