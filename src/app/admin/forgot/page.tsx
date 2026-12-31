import { AdminIcon } from "@/components/admin/AdminIcon";
import { ForgotPassword } from "@/components/admin/PasswordReset";
import styles from "../admin.module.css";

export default function Page() {
  return <section className={`${styles.loginPanel} ${styles.loginSolo}`}>
    <span className={styles.panelIcon}><AdminIcon name="lock" size={23} /></span>
    <p className={styles.eyebrow}>Admin access</p><h1>Forgot password<span>.</span></h1>
    <p className={styles.muted}>We’ll send a one-time link to the owner’s email address.</p>
    <ForgotPassword />
  </section>;
}
