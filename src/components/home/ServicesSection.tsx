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
            <h3>{service.name}</h3>
            <p>{service.summary}</p>
            <Link href={servicePath(service.slug)}>{service.name} services <Arrow /></Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
