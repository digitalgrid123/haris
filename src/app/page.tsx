import { PortfolioHome } from "@/components/home/PortfolioHome";
import { getHomeContent } from "@/server/services/home-content";
import { homeMetadata } from "@/server/services/home-seo";
import { site } from "@/config/site";
import { JsonLd, personId, personNode, webPageNode, websiteNode } from "@/server/seo/structured-data";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return homeMetadata(await getHomeContent(), site.url, site.isConfigured);
}

export default async function HomePage() {
  const content = await getHomeContent();
  return (
    <>
      <JsonLd nodes={[websiteNode(), personNode(content), webPageNode("ProfilePage", "/", content.seoTitle, content.seoDescription, { mainEntity: { "@id": personId() }, about: { "@id": personId() } })]} />
      <PortfolioHome content={content} />
    </>
  );
}
