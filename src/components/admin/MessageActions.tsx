"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import styles from "@/app/admin/admin.module.css";
import {
  connectionMessage,
  responseMessage,
} from "@/components/ui/request-feedback";
import { AdminIcon } from "./AdminIcon";

export function MessageActions({
  id,
  status,
  sender,
}: {
  id: string;
  status: "read" | "unread";
  sender?: string;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [notice, setNotice] = useState("");
  const [failed, setFailed] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const deleteRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  useEffect(() => {
    if (!confirm) return;
    const dialog = dialogRef.current;
    const trigger = deleteRef.current;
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
  async function act(remove: boolean) {
    if (pending) return;
    setPending(true);
    setNotice("");
    setFailed(false);
    try {
      const response = await fetch(`/api/admin/messages/${id}`, {
        method: remove ? "DELETE" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          remove
            ? { confirm: true }
            : { status: status === "read" ? "unread" : "read" },
        ),
        signal: AbortSignal.timeout(15000),
      });
      if (response.status === 401) {
        router.replace("/admin/login");
        return;
      }
      setFailed(!response.ok);
      setNotice(
        await responseMessage(
          response,
          response.ok
            ? "Updated successfully."
            : "Could not complete the action. Refresh the inbox and try again.",
        ),
      );
      if (response.ok) {
        setConfirm(false);
        router.refresh();
      }
    } catch (error) {
      setFailed(true);
      setNotice(connectionMessage(error, "This action"));
    } finally {
      setPending(false);
    }
  }
  return (
    <div className={styles.actionGroup} aria-busy={pending}>
      <div className={styles.actionButtons}>
        <button disabled={pending} onClick={() => act(false)}>
          {pending && !confirm
            ? "Saving..."
            : status === "unread"
              ? "Mark as read"
              : "Mark unread"}
        </button>
        <button
          ref={deleteRef}
          className={styles.deleteButton}
          disabled={pending}
          onClick={() => {
            setNotice("");
            setFailed(false);
            setConfirm(true);
          }}
        >
          Delete
        </button>
      </div>
      <dialog
        ref={dialogRef}
        className={styles.deleteModal}
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        onCancel={(event) => {
          event.preventDefault();
          if (!pending) setConfirm(false);
        }}
      >
        <div className={styles.modalContent} aria-busy={pending}>
          <span className={styles.deleteIcon}>
            <AdminIcon name="alert" size={26} />
          </span>
          <p className={styles.eyebrow}>Delete inquiry</p>
          <h2 id={titleId}>Delete this message?</h2>
          <p id={descriptionId} className={styles.muted}>
            {sender ? (
              <>
                The inquiry from <strong>{sender}</strong> will be permanently
                removed from your inbox.
              </>
            ) : (
              "This inquiry will be permanently removed from your inbox."
            )}{" "}
            This action cannot be undone.
          </p>
          <p className={styles.feedback} role="alert">
            {failed ? notice : ""}
          </p>
          <div className={styles.modalActions}>
            <button
              ref={cancelRef}
              type="button"
              className={styles.secondaryButton}
              disabled={pending}
              onClick={() => setConfirm(false)}
            >
              Cancel
            </button>
            <button
              type="button"
              className={styles.dangerButton}
              disabled={pending}
              onClick={() => act(true)}
            >
              {pending ? "Deleting..." : "Yes, delete"}
            </button>
          </div>
        </div>
      </dialog>
      <span
        className={styles.actionNotice}
        data-error={failed}
        role={failed ? "alert" : "status"}
      >
        {confirm ? "" : notice}
      </span>
    </div>
  );
}
