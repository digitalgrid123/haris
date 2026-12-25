"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import styles from "@/app/admin/admin.module.css";
import { connectionMessage } from "@/components/ui/request-feedback";
import { AdminIcon } from "./AdminIcon";

export function AdminLogout() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [confirm, setConfirm] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  useEffect(() => {
    if (!confirm) return;
    const dialog = dialogRef.current;
    const trigger = triggerRef.current;
    if (!dialog) return;
    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    cancelRef.current?.focus();
    document.body.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
      trigger?.focus();
    };
  }, [confirm]);
  async function logout() {
    if (pending) return;
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/admin/logout", { method: "POST", signal: AbortSignal.timeout(15000) });
      if (!response.ok) { setError("Could not sign out. Try again."); return; }
      router.replace("/admin/login");
      router.refresh();
    } catch (error) { setError(connectionMessage(error, "Sign-out")); }
    finally { setPending(false); }
  }
  return <div>
    <button ref={triggerRef} type="button" className={styles.secondaryButton} disabled={pending} onClick={() => { setError(""); setConfirm(true); }}>Sign out</button>
    <dialog ref={dialogRef} className={styles.deleteModal} aria-labelledby={titleId} aria-describedby={descriptionId} onCancel={(event) => { event.preventDefault(); if (!pending) setConfirm(false); }}>
      <div className={styles.modalContent} aria-busy={pending}>
        <span className={styles.panelIcon}><AdminIcon name="lock" size={26} /></span>
        <p className={styles.eyebrow}>Your workspace</p>
        <h2 id={titleId}>Ready to sign out?</h2>
        <p id={descriptionId} className={styles.muted}>You’ll need to sign in again to access your inbox. Your saved messages will stay right here.</p>
        <p role="alert" className={styles.feedback}>{error}</p>
        <div className={styles.modalActions}>
          <button ref={cancelRef} type="button" className={styles.secondaryButton} disabled={pending} onClick={() => setConfirm(false)}>Cancel</button>
          <button type="button" className={styles.primaryButton} disabled={pending} onClick={logout}>{pending ? "Signing out..." : "Yes, sign out"}</button>
        </div>
      </div>
    </dialog>
  </div>;
}
