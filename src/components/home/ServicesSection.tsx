import Image from "next/image";
import Link from "next/link";
import { FrameMarkers } from "@/components/layout/FrameMarkers";
import { Arrow } from "@/components/ui/Arrow";
import { services, servicePath } from "@/config/services";
import styles from "./ServicesSection.module.css";

export function ServicesSection() {
  return (
    <section id="services" aria-labelledby="services-title" className={styles.section}>
      <FrameMarkers />
      <div className={styles.heading} data-motion="heading">
        <p>Freelance services</p>
        <h2 id="services-title">Hire a freelance developer in Lahore</h2>
        <span>I work with clients in Pakistan and remotely on websites, web apps and online stores.</span>
      </div>
      <ul className={styles.grid}>
        {services.map((service) => (
          <li className={styles.card} key={service.slug}>
            <div className={styles.preview}><div><Image src={service.shots[0].src} alt={service.shots[0].alt} fill quality={90} sizes="(max-width: 768px) 90vw, 45vw" /></div></div>
            <div className={styles.edge} aria-hidden="true"><span className={styles.go}><Arrow direction="up-right" /></span></div>
            <div className={styles.copy}>
              <h3><Link href={servicePath(service.slug)}>{service.name}</Link></h3>
              <p>{service.summary}</p>
              <ul className={styles.tags} aria-label="Main tools">{service.stack.slice(0, 3).map((item) => <li key={item}>{item}</li>)}</ul>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
