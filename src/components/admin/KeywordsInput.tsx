"use client";

import { useState } from "react";
import { normalizeKeywords } from "@/config/home-content";
import styles from "@/app/admin/admin.module.css";

export function KeywordsInput({ value, disabled, invalid = false, onChange }: { value: string[]; disabled: boolean; invalid?: boolean; onChange: (keywords: string[]) => void }) {
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  function add() {
    if (!input.trim()) return;
    const result = normalizeKeywords([...value, ...input.split(",")]);
    if (!result.ok) { setError(result.error); return; }
    onChange(result.value); setInput(""); setError("");
  }
  return <div>
    <div className={styles.keywordEntry}><input id="home-seoKeywords" name="seoKeywords" value={input} disabled={disabled} placeholder="Enter a keyword, then select Add" maxLength={400} aria-invalid={invalid || Boolean(error)} aria-describedby="help-seoKeywords keyword-hint keyword-error" onChange={event => setInput(event.target.value)} onKeyDown={event => { if (event.key === "Enter") { event.preventDefault(); add(); } }} /><button type="button" className={styles.secondaryButton} disabled={disabled || !input.trim()} onClick={add}>Add keyword</button></div>
    <p id="keyword-hint" className={styles.keywordHint}>Add one keyword or paste several separated by commas. Press Enter to add.</p>
    <ul className={styles.keywordTags} aria-label="Added SEO keywords">{value.map(keyword => <li key={keyword}><span>{keyword}</span><button type="button" aria-label={`Remove keyword ${keyword}`} disabled={disabled} onClick={() => { onChange(value.filter(item => item !== keyword)); setError(""); document.getElementById("home-seoKeywords")?.focus(); }}><svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><path d="m4 4 8 8m0-8-8 8" /></svg></button></li>)}</ul>
    <p id="keyword-error" role="alert" className={styles.fieldError}>{error}</p>
  </div>;
}
