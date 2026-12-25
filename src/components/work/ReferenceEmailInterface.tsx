import Image from "next/image";
import styles from "./ReferenceEmailInterface.module.css";

const root = "/images/work/reference-email";

export function ReferenceEmailInterface() {
  return (
    <div className={styles.frame} aria-label="XEmailAudit reference interface study">
      <div className={styles.interface}>
        <div className={styles.sidebar}>
          <div><Image src={`${root}/logo.svg`} alt="XEmailAudit" width={208} height={56} unoptimized /><Image src={`${root}/sidebar.svg`} alt="Dashboard navigation" width={208} height={336} unoptimized /></div>
          <Image src={`${root}/sidebar-footer.svg`} alt="Free trial and upgrade" width={208} height={134} unoptimized />
        </div>
        <div className={styles.main}>
          <div className={styles.nav}><Image src={`${root}/navbar-heading.svg`} alt="Dashboard" width={40} height={24} unoptimized /><Image src={`${root}/navbar-settings.svg`} alt="Account settings" width={228} height={40} unoptimized /></div>
          <div className={styles.body}><Image src={`${root}/body.svg`} alt="Email audits, spam activity, provider deliverability, and domain audit tables" width={1232} height={846} unoptimized /></div>
        </div>
      </div>
    </div>
  );
}

export const referenceScreens = [
  { file: "dashboard", caption: "dashboard.jpg", alt: "XEmailAudit dashboard overview" },
  { file: "ip-reputation", caption: "ip-reputation.jpg", alt: "IP reputation interface" },
  { file: "plans", caption: "Plans.jpg", alt: "Subscription plans interface" },
  { file: "tools", caption: "Tools.jpg", alt: "Email audit tools interface" },
  { file: "integrations", caption: "Integrations.jpg", alt: "Email platform integrations interface" },
  { file: "automatic-test", caption: "Automatic_Test.jpg", alt: "Automatic email testing interface" },
];

export function ReferenceEmailScreen({ file, alt }: { file: string; alt: string }) {
  return <div className={styles.frame}><Image className={styles.screen} src={`${root}/${file}.png`} alt={alt} width={802} height={551} unoptimized /></div>;
}
