"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { MaskIcon } from "@/components/ui/MaskIcon";
import styles from "@/app/admin/admin.module.css";
import { connectionMessage, responseMessage } from "@/components/ui/request-feedback";

export function AdminLogin({ configured }: { configured: boolean }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setPending(true);
    setError("");
    const data = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(data)), signal: AbortSignal.timeout(15000) });
      if (!response.ok) {
        setError(await responseMessage(response, response.status === 429 ? "Too many attempts. Try again in 15 minutes." : "Sign-in is temporarily unavailable. Please try again."));
        return;
      }
      router.replace("/admin");
      router.refresh();
    } catch (error) { setError(connectionMessage(error, "Sign-in")); }
    finally { setPending(false); }
  }
  return <form className={styles.loginForm} method="post" action="/api/admin/login" onSubmit={submit} aria-busy={pending}>
    {!configured && <p className={styles.notice} role="status">Sign-in is currently unavailable. Please try again later.</p>}
    <label htmlFor="admin-username">Username</label><input id="admin-username" name="username" autoComplete="username" autoCapitalize="none" spellCheck={false} placeholder="Your admin username" maxLength={100} required disabled={!configured || pending} aria-describedby={error ? "login-feedback" : undefined} />
    <label htmlFor="admin-password">Password</label><div className={styles.passwordField}><input id="admin-password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="Enter your password" maxLength={1024} required disabled={!configured || pending} aria-describedby={error ? "login-feedback" : undefined} /><button type="button" aria-controls="admin-password" aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword} disabled={!configured || pending} onClick={() => setShowPassword(!showPassword)}><MaskIcon src={showPassword ? "/icons/eye-off.svg" : "/icons/eye.svg"} size={20} /></button></div>
    <button className={styles.primaryButton} disabled={!configured || pending}>{pending ? "Signing in..." : "Sign in"}</button>
    <p id="login-feedback" className={styles.feedback} role="alert">{error}</p>
    <p className={styles.loginSwitch}><Link href="/admin/forgot">Forgot password?</Link></p>
  </form>;
}
