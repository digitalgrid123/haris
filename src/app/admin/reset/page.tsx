import { AdminIcon } from "@/components/admin/AdminIcon";
import { ResetPassword } from "@/components/admin/PasswordReset";
import styles from "../admin.module.css";

export default function Page() {
  return <section className={`${styles.loginPanel} ${styles.loginSolo}`}>
    <span className={styles.panelIcon}><AdminIcon name="lock" size={23} /></span>
    <p className={styles.eyebrow}>Admin access</p><h1>New password<span>.</span></h1>
    <p className={styles.muted}>Choose a new password. Every device will be signed out.</p>
    <ResetPassword />
  </section>;
}
