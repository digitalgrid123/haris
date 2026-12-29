import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ContactSection } from "@/components/contact/ContactSection";
import { Arrow } from "@/components/ui/Arrow";
import { services, servicePath } from "@/config/services";
import { site } from "@/config/site";
import { pageMetadata } from "@/server/services/page-seo";
import { getHomeContent } from "@/server/services/home-content";
import { JsonLd, breadcrumbNode, personId, personNode, webPageNode } from "@/server/seo/structured-data";
import styles from "./service.module.css";

export const revalidate = 300;
export const dynamicParams = false;
export function generateStaticParams() { return services.map(({ slug }) => ({ slug })); }
type Props = { params: Promise<{ slug: string }> };
async function findService(params: Props["params"]) { const { slug } = await params; const service = services.find((item) => item.slug === slug); if (!service) notFound(); return service; }

export async function generateMetadata({ params }: Props) {
  const service = await findService(params);
  return pageMetadata({ title: service.title, description: service.description, keywords: [], socialTitle: "", socialDescription: "", image: "", imageAlt: "", index: true, follow: true }, servicePath(service.slug));
}

export default async function Page({ params }: Props) {
  const [service, shared] = await Promise.all([findService(params), getHomeContent()]);
  const path = servicePath(service.slug);
  const url = `${site.url}${path}`;
  const offer = { "@type": "Service", "@id": `${url}#service`, name: service.heading, serviceType: service.name, description: service.description, url, provider: { "@id": personId() } };
  return (
    <>
      <JsonLd nodes={[personNode(shared), offer, webPageNode("WebPage", path, service.title, service.description, { mainEntity: { "@id": `${url}#service` } }), breadcrumbNode([{ name: service.name, path }])]} />
      <Header />
      <main id="home" className={`container-shell ${styles.shell}`}>
        <section className={styles.intro}>
          <p className={styles.eyebrow}>Freelance services</p>
          <h1>{service.heading}</h1>
          <p>{service.intro}</p>
          <Link href="#contact" className={styles.action}>Start a project <Arrow /></Link>
        </section>
        <section className={styles.section}>
          <h2>What I can do for you</h2>
          <ul className={styles.list}>{service.deliverables.map((item) => <li key={item}>{item}</li>)}</ul>
          <ul className={styles.tags} aria-label="Tools and technologies">{service.stack.map((item) => <li key={item}>{item}</li>)}</ul>
        </section>
        <section className={styles.section}>
          <h2>Related work</h2>
          <ul className={styles.grid}>{service.work.map((item) => <li className={styles.card} key={item.href}><h3><Link href={item.href}>{item.name} <Arrow /></Link></h3><p>{item.note}</p></li>)}</ul>
        </section>
        <section className={styles.section}>
          <h2>Common questions</h2>
          <div className={styles.faq}>{service.faq.map((item) => <div key={item.question}><h3>{item.question}</h3><p>{item.answer}</p></div>)}</div>
        </section>
        <section className={styles.section}>
          <h2>Other services</h2>
          <ul className={styles.tags}>{services.filter((item) => item.slug !== service.slug).map((item) => <li key={item.slug}><Link href={servicePath(item.slug)}>{item.name}</Link></li>)}</ul>
        </section>
        <ContactSection content={shared} />
      </main>
      <Footer content={shared} />
    </>
  );
}
