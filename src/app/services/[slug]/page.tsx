import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { FrameMarkers } from "@/components/layout/FrameMarkers";
import { ContactSection } from "@/components/contact/ContactSection";
import { Arrow } from "@/components/ui/Arrow";
import { projectPath } from "@/config/project-pages";
import { commonFaq, processSteps, services, servicePath } from "@/config/services";
import { person, site } from "@/config/site";
import { pageMetadata } from "@/server/services/page-seo";
import { getPublishedProjects } from "@/server/services/projects";
import { getHomeContent } from "@/server/services/home-content";
import { JsonLd, breadcrumbNode, personId, personNode, webPageNode } from "@/server/seo/structured-data";
import styles from "./service.module.css";

/** Small illustrations for the three steps; decorative, so hidden from assistive technology. */
const stepArt = [
  <div className={styles.chat} key="chat"><p>Hi Haris, I have an idea for a project.</p><p>Great, tell me more!</p></div>,
  <ul className={styles.plan} key="plan"><li>Scope</li><li>Timeline</li><li>Price</li></ul>,
  <div className={styles.browser} key="browser"><span /><b>Live</b><i /><i /><i /></div>,
];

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
  const [service, shared, projects] = await Promise.all([findService(params), getHomeContent(), getPublishedProjects(true)]);
  const [mainShot, sideShot] = service.shots;
  const faq = [...service.faq, ...commonFaq];
  const path = servicePath(service.slug);
  const url = `${site.url}${path}`;
  const offer = { "@type": "Service", "@id": `${url}#service`, name: service.heading, serviceType: service.name, description: service.description, url, provider: { "@id": personId() } };
  return (
    <>
      <JsonLd nodes={[personNode(shared), offer, webPageNode("WebPage", path, service.title, service.description, { mainEntity: { "@id": `${url}#service` } }), { "@type": "FAQPage", "@id": `${url}#faq`, mainEntity: faq.map((item) => ({ "@type": "Question", name: item.question, acceptedAnswer: { "@type": "Answer", text: item.answer } })) }, breadcrumbNode([{ name: service.name, path }])]} />
      <Header />
      <main id="home" className={`container-shell ${styles.shell}`}>
        <section className={styles.frame} aria-labelledby="service-title">
          <FrameMarkers />
          <div className={styles.hero}>
            <div className={styles.introduction}>
              <p className={styles.chip}><i aria-hidden="true" />Available for freelance work</p>
              <h1 id="service-title">{service.heading}</h1>
              <p className={styles.lead}>{service.intro}</p>
              <div className={styles.actions}>
                <Link href="#contact" className={styles.primary}>Start a project <Arrow /></Link>
                <Link href="#related-work" className={styles.secondary}>Related work <Arrow direction="down" /></Link>
              </div>
            </div>
            <div className={styles.stage}>
              <div className={styles.mainShot}><Image src={mainShot.src} alt={mainShot.alt} fill preload quality={90} sizes="(max-width: 992px) 90vw, 45vw" /></div>
              <div className={styles.sideShot}><Image src={sideShot.src} alt={sideShot.alt} fill quality={90} sizes="(max-width: 992px) 50vw, 24vw" /></div>
              <span className={styles.badge}>{shared.experience}</span>
            </div>
          </div>
        </section>

        <section className={styles.section} aria-labelledby="offer-title">
          <FrameMarkers />
          <div className={styles.split}>
            <div className={styles.aside}>
              <h2 id="offer-title">What I can do for you</h2>
              <p>Tools I use for this work</p>
              <ul className={styles.stack}>{service.stack.map((item, index) => <li key={item} data-tone={index % 5}>{item}</li>)}</ul>
            </div>
            <ul className={styles.offers}>{service.deliverables.map((item) => <li key={item.title}><h3>{item.title}</h3><p>{item.text}</p></li>)}</ul>
          </div>
        </section>

        <section id="related-work" className={styles.section} aria-labelledby="related-title">
          <FrameMarkers />
          <h2 id="related-title" className={styles.centered}>Related work</h2>
          <ul className={styles.work}>
            {service.work.map((item) => {
              const project = projects.find((entry) => projectPath(entry) === item.href);
              return (
                <li className={styles.project} key={item.href}>
                  <div className={styles.preview}><div><Image src={item.image} alt={`${item.name} screenshot`} fill quality={90} sizes="(max-width: 992px) 90vw, 50vw" /></div></div>
                  <div className={styles.projectCopy}>
                    {project && <p className={styles.category}>{project.category}</p>}
                    <h3>{item.name}</h3>
                    <p>{item.note}</p>
                    <div className={styles.actions}>
                      <Link href={item.href} className={styles.primary} aria-label={`View ${item.name} project`}>View project <Arrow /></Link>
                      {project?.liveUrl && <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className={styles.secondary} aria-label={`${item.name} live site`}>Live site <Arrow direction="up-right" /></a>}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <section className={styles.section} aria-labelledby="process-title">
          <FrameMarkers />
          <h2 id="process-title" className={styles.centered}>How we work together</h2>
          <ol className={styles.steps}>{processSteps.map((step, index) => <li key={step.title}><div className={styles.art} aria-hidden="true">{stepArt[index]}</div><div className={styles.stepCopy}><h3>{step.title}</h3><p>{step.text}</p></div></li>)}</ol>
        </section>

        <section className={styles.section} aria-labelledby="faq-title">
          <FrameMarkers />
          <div className={styles.split}>
            <div className={`${styles.aside} ${styles.sticky}`}>
              <h2 id="faq-title">Common questions</h2>
              <p>What clients usually want to know before we start.</p>
              <div className={styles.ask}>
                <Image src={person.image} alt="" width={56} height={56} quality={90} />
                <div><h3>Have a different question?</h3><p>Send it over and I will answer it myself.</p></div>
                <Link href="#contact" className={styles.primary}>Ask a question <Arrow /></Link>
              </div>
            </div>
            <div className={styles.faq}>{faq.map((item, index) => <details key={item.question} name="faq" open={index === 0}><summary><h3>{item.question}</h3></summary><p>{item.answer}</p></details>)}</div>
          </div>
        </section>

        <section className={styles.section} aria-labelledby="other-title">
          <FrameMarkers />
          <h2 id="other-title" className={styles.centered}>Other services</h2>
          <ul className={styles.others}>
            {services.filter((item) => item.slug !== service.slug).map((item) => (
              <li key={item.slug}>
                <div className={styles.preview}><div><Image src={item.shots[0].src} alt="" fill quality={90} sizes="(max-width: 576px) 40vw, (max-width: 992px) 45vw, 24vw" /></div></div>
                <div className={styles.otherCopy}>
                  <h3><Link href={servicePath(item.slug)}>{item.name}</Link></h3>
                  <p>{item.stack.slice(0, 3).join(", ")}</p>
                </div>
                <span className={styles.go} aria-hidden="true"><Arrow direction="up-right" /></span>
              </li>
            ))}
          </ul>
        </section>
        <ContactSection content={shared} />
      </main>
      <Footer content={shared} />
    </>
  );
}
