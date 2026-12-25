import { PortfolioHome } from "@/components/home/PortfolioHome";
import { getHomeContent } from "@/server/services/home-content";
import { homeMetadata } from "@/server/services/home-seo";
import { site } from "@/config/site";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return homeMetadata(await getHomeContent(), site.url, site.isConfigured);
}

export default async function HomePage() {
  const content = await getHomeContent();
  const structuredData = { "@context": "https://schema.org", "@type": "ProfilePage", url: content.seoCanonical || `${site.url}/`, name: content.seoTitle, description: content.seoDescription, mainEntity: { "@type": "Person", name: content.name, jobTitle: content.role, url: site.url } };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
      <PortfolioHome content={content} />
    </>
  );
}
