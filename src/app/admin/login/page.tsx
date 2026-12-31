import { redirect } from "next/navigation";
import { getAdminSession } from "@/server/auth/admin";
import { getCredentials } from "@/server/auth/credentials";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { AdminIcon } from "@/components/admin/AdminIcon";
import styles from "../admin.module.css";

export default async function AdminLoginPage() {
  if (await getAdminSession()) redirect("/admin");
  return <div className={styles.loginLayout}>
    <aside className={styles.loginStory}>
      <p className={styles.eyebrow}><span className={styles.liveDot} /> Your personal workspace</p>
      <h2>A little space for<br />big possibilities<span>.</span></h2>
      <p className={styles.muted}>Every great project starts with a conversation. Keep yours together, right here.</p>
      <div className={styles.mailArtwork} aria-hidden="true"><div className={styles.artOrbit} /><div className={styles.artNote}><span /><span /><span /></div><div className={styles.artEnvelope}><AdminIcon name="inbox" size={56} /></div><span className={styles.artBadge}><AdminIcon name="check" size={18} /> A new connection</span></div>
      <p className={styles.storyCaption}>Thoughtfully built. Personally managed.</p>
    </aside>
    <section className={styles.loginPanel}>
      <span className={styles.panelIcon}><AdminIcon name="lock" size={23} /></span>
      <p className={styles.eyebrow}>Admin access</p><h1>Welcome back<span>.</span></h1>
      <p className={styles.muted}>Sign in to your portfolio workspace.</p><AdminLogin configured={Boolean(await getCredentials().catch(() => null))} />
      <p className={styles.loginFootnote}><AdminIcon name="lock" size={13} /> Private access. Just for you.</p>
    </section>
  </div>;
}
