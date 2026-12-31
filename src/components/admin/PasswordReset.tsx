"use client";

import { BackLink } from "@/components/ui/BackLink";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { connectionMessage, responseMessage } from "@/components/ui/request-feedback";
import styles from "@/app/admin/admin.module.css";

async function post(path: string, body: unknown) {
  try {
    const response = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal: AbortSignal.timeout(20000) });
    return { ok: response.ok, text: await responseMessage(response, response.ok ? "Done." : "Something went wrong. Please try again.") };
  } catch (error) { return { ok: false, text: connectionMessage(error, "This") }; }
}

export function ForgotPassword() {
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);
  return <form className={styles.loginForm} aria-busy={pending} onSubmit={async (event) => { event.preventDefault(); if (pending) return; setPending(true); setResult(await post("/api/admin/password/forgot", {})); setPending(false); }}>
    {result?.ok ? <p className={styles.notice} role="status">{result.text} It works for 30 minutes. Check spam if you can’t see it.</p> : <>
      <button className={styles.primaryButton} disabled={pending}>{pending ? "Sending..." : "Email me a reset link"}</button>
      <p className={styles.feedback} role="alert">{result?.text}</p>
    </>}
    <div className={styles.loginBack}><BackLink href="/admin/login">Back to sign in</BackLink></div>
  </form>;
}

export function ResetPassword() {
  const [pending, setPending] = useState(false);
  const [show, setShow] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const data = new FormData(event.currentTarget);
    if (data.get("password") !== data.get("confirm")) { setResult({ ok: false, text: "The two passwords do not match." }); return; }
    setPending(true);
    const saved = await post("/api/admin/password/reset", { token: window.location.hash.slice(1), password: data.get("password") });
    setResult(saved); setPending(false);
    if (saved.ok) history.replaceState(null, "", window.location.pathname);
  }
  if (result?.ok) return <div className={styles.loginForm}><p className={styles.notice} role="status">{result.text}</p><p className={styles.loginSwitch}><Link href="/admin/login">Go to sign in</Link></p></div>;
  return <form className={styles.loginForm} method="post" onSubmit={submit} aria-busy={pending}>
    <label htmlFor="new-password">New password</label><input id="new-password" name="password" type={show ? "text" : "password"} autoComplete="new-password" minLength={8} maxLength={72} required disabled={pending} placeholder="At least 8 characters" />
    <label htmlFor="confirm-password">Type it again</label><input id="confirm-password" name="confirm" type={show ? "text" : "password"} autoComplete="new-password" minLength={8} maxLength={72} required disabled={pending} />
    <label className={styles.loginShow}><input type="checkbox" checked={show} onChange={(event) => setShow(event.target.checked)} /> Show password</label>
    <button className={styles.primaryButton} disabled={pending}>{pending ? "Saving..." : "Save new password"}</button>
    <p className={styles.feedback} role="alert">{result?.text}</p>
    <p className={styles.loginSwitch}><Link href="/admin/forgot">Ask for a new link</Link></p>
  </form>;
}
