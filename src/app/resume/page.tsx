import { ResumeView } from "@/components/pages/ResumeView";
import { getPageContent } from "@/server/services/page-content";
import { getHomeContent } from "@/server/services/home-content";
import { pageMetadata } from "@/server/services/page-seo";
import { JsonLd, breadcrumbNode, personId, personNode, webPageNode } from "@/server/seo/structured-data";

export const revalidate = 300;
export async function generateMetadata() { return pageMetadata((await getPageContent("resume")).seo, "/resume"); }
export default async function Page() {
  const [content, shared] = await Promise.all([getPageContent("resume"), getHomeContent()]);
  return (
    <>
      <JsonLd nodes={[personNode(shared), webPageNode("ProfilePage", "/resume", content.seo.title, content.seo.description, { mainEntity: { "@id": personId() } }), breadcrumbNode([{ name: "Resume", path: "/resume" }])]} />
      <ResumeView content={content} />
    </>
  );
}
