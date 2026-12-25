import "server-only";
import { person, site } from "@/config/site";
import type { HomeContent } from "@/config/home-content";

type Node = Record<string, unknown>;
const absolute = (path: string) => new URL(path, site.url).href;

export const personId = () => `${site.url}/#person`;
export const websiteId = () => `${site.url}/#website`;

/** Profile links shown in the footer double as the person's verified identities (sameAs). */
export function profileLinks(content: Pick<HomeContent, "footerLinkedIn" | "footerGitHub" | "footerX">) {
  return [content.footerLinkedIn, content.footerGitHub, content.footerX].filter((link): link is string => /^https:\/\//.test(link || ""));
}

export function personNode(content: Pick<HomeContent, "footerLinkedIn" | "footerGitHub" | "footerX">): Node {
  return {
    "@type": "Person",
    "@id": personId(),
    name: person.fullName,
    alternateName: person.alternateName,
    jobTitle: person.jobTitle,
    url: `${site.url}/`,
    image: absolute(person.image),
    worksFor: { "@type": "Organization", name: person.worksFor },
    alumniOf: { "@type": "CollegeOrUniversity", name: person.alumniOf },
    address: { "@type": "PostalAddress", addressLocality: person.locality, addressRegion: person.region, addressCountry: person.country },
    knowsAbout: [...person.knowsAbout],
    sameAs: profileLinks(content),
  };
}

export function websiteNode(): Node {
  return { "@type": "WebSite", "@id": websiteId(), url: `${site.url}/`, name: `${person.fullName} — ${person.jobTitle}`, alternateName: site.brand, inLanguage: "en", publisher: { "@id": personId() } };
}

export function breadcrumbNode(trail: { name: string; path: string }[]): Node {
  return {
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Home", path: "/" }, ...trail].map((item, index) => ({ "@type": "ListItem", position: index + 1, name: item.name, item: absolute(item.path) })),
  };
}

export function webPageNode(type: string, path: string, name: string, description: string, extra: Node = {}): Node {
  return { "@type": type, "@id": `${absolute(path)}#webpage`, url: absolute(path), name, description, inLanguage: "en", isPartOf: { "@id": websiteId() }, ...extra };
}

/** Renders one JSON-LD graph. Escapes "<" so content can never close the script tag. */
export function JsonLd({ nodes }: { nodes: Node[] }) {
  const json = JSON.stringify({ "@context": "https://schema.org", "@graph": nodes }).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
