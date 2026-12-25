"use client";

import { Arrow } from "@/components/ui/Arrow";

import { useState, type FormEvent } from "react";
import styles from "./ContactSection.module.css";
import { connectionMessage, responseMessage } from "@/components/ui/request-feedback";

export function ContactForm({ title = "Got an inquiry?", description = "Have a project in mind? Send me a message.", buttonLabel = "Send message", namePlaceholder = "Your name", emailPlaceholder = "you@example.com", messagePlaceholder = "A little about your idea…" }: { title?: string; description?: string; buttonLabel?: string; namePlaceholder?: string; emailPlaceholder?: string; messagePlaceholder?: string }) {
  const [status, setStatus] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [failed, setFailed] = useState(false);

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSending) return;
    setIsSending(true);
    setStatus("");
    setFailed(false);
    const form = event.currentTarget;
    const data = new FormData(form);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(data)),
        signal: AbortSignal.timeout(15000),
      });
      setFailed(!response.ok);
      setStatus(await responseMessage(response, response.ok ? "Your message has been received. Thank you!" : "Your message could not be sent. Please try again later."));
      if (response.status === 201) form.reset();
    } catch (error) {
      setFailed(true);
      setStatus(error instanceof Error && error.name === "TimeoutError" ? "The request timed out. Your message may have arrived; please wait before sending again." : connectionMessage(error, "Sending"));
    } finally {
      setIsSending(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={sendMessage} aria-busy={isSending}>
      <h3>{title}</h3>
      <p className={styles.formNote}>{description}</p>
      <div hidden aria-hidden="true"><label htmlFor="contact-website">Website</label><input id="contact-website" name="website" autoComplete="off" tabIndex={-1} /></div>
      <div className={styles.fields}>
        <div><label htmlFor="contact-name">Your name</label><input id="contact-name" name="name" autoComplete="name" placeholder={namePlaceholder} maxLength={100} required /></div>
        <div><label htmlFor="contact-email">Your email</label><input id="contact-email" name="email" type="email" autoComplete="email" placeholder={emailPlaceholder} maxLength={254} required /></div>
      </div>
      <div className={styles.messageField}><label htmlFor="contact-message">Your message</label><textarea id="contact-message" name="message" placeholder={messagePlaceholder} rows={4} minLength={10} maxLength={5000} required /></div>
      <button type="submit" disabled={isSending}>{isSending ? "Sending..." : buttonLabel}<Arrow direction="up-right" /></button>
      <p role={failed ? "alert" : "status"} data-state={status ? failed ? "error" : "success" : undefined} className={styles.status}>{status}</p>
    </form>
  );
}
