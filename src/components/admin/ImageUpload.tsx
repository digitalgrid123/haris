"use client";

import Image from "next/image";
import { DeleteItemButton } from "./ItemControls";
import { useEffect, useId, useRef, useState } from "react";
import { connectionMessage, responseMessage } from "@/components/ui/request-feedback";
import styles from "@/app/admin/admin.module.css";

export function ImageUpload({ value, disabled, label = "Image", onChange, onBusy, onRemove }: { onRemove?: () => void; value: string; disabled: boolean; label?: string; onChange: (url: string, dimensions?: { width: number; height: number }) => void; onBusy: (busy: boolean) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const previewTrigger = useRef<HTMLButtonElement>(null);
  const id = useId();
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [broken, setBroken] = useState("");
  const [preview, setPreview] = useState(false);
  useEffect(() => {
    if (!preview) return;
    const dialog = dialogRef.current;
    const trigger = previewTrigger.current;
    const previous = document.body.style.overflow;
    dialog?.showModal();
    document.body.style.overflow = "hidden";
    return () => { dialog?.close(); document.body.style.overflow = previous; trigger?.focus(); };
  }, [preview]);
  async function upload(file?: File) {
    if (!file || uploading) return;
    setError("");
    if (file.size > 4 * 1024 * 1024) { setError("Choose an image smaller than 4 MB."); if (inputRef.current) inputRef.current.value = ""; return; }
    setUploading(true); onBusy(true);
    try {
      const body = new FormData(); body.append("file", file);
      const response = await fetch("/api/admin/media", { method: "POST", body, signal: AbortSignal.timeout(30000) });
      if (!response.ok) { setError(await responseMessage(response, "The upload failed. Please try again.")); return; }
      const result = await response.json();
      if (typeof result.url !== "string" || !/^\/media\/[a-f0-9]{24}$/.test(result.url)) throw new Error("Invalid upload response");
      setBroken(""); onChange(result.url, { width: result.width, height: result.height });
    } catch (error) { setError(connectionMessage(error, "Uploading")); }
    finally { setUploading(false); onBusy(false); if (inputRef.current) inputRef.current.value = ""; }
  }
  const hasImage = Boolean(value) && broken !== value;
  return <div className={styles.imagePicker} aria-busy={uploading}>
    <div className={styles.imagePickerPreview}>
      {hasImage ? <Image src={value} alt={`${label} preview`} width={640} height={400} unoptimized onError={() => setBroken(value)} style={{ objectFit: "contain", height: "100%", width: "100%" }} /> : <div className={styles.imagePlaceholder}><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8" cy="8" r="1.5"/><path d="m3 17 5-5 4 4 3-3 6 6"/></svg><strong>{value ? "Image unavailable" : "No image selected"}</strong><span>{value ? "Replace the image or check its URL." : "Upload an image to get started."}</span></div>}
    </div>
    <div className={styles.imagePickerActions}>
      <button type="button" className={styles.secondaryButton} disabled={disabled || uploading} onClick={() => inputRef.current?.click()}>{uploading ? "Uploading..." : value ? "Replace image" : "Upload image"}</button>
      {hasImage && <button ref={previewTrigger} type="button" className={styles.secondaryButton} disabled={uploading} onClick={() => setPreview(true)}>Preview image</button>}
      {value && onRemove ? <DeleteItemButton label={label.toLowerCase()} disabled={disabled || uploading} onClick={onRemove} /> : value ? <button type="button" className={styles.removeImageButton} disabled={disabled || uploading} onClick={() => { if (onRemove) onRemove(); else onChange(""); setError(""); }}>Remove image</button> : null}
    </div>
    <input ref={inputRef} id={id} type="file" accept="image/jpeg,image/png,image/webp,image/avif" hidden disabled={disabled || uploading} aria-label={`Choose ${label.toLowerCase()}`} onChange={event => void upload(event.target.files?.[0])} />
    <p className={styles.imagePickerHint}>JPEG, PNG, WebP or AVIF · Up to 4 MB. Uploaded images are public. Removing a selection does not delete the stored file.</p>
    {error && <p className={styles.fieldError} role="alert">{error}</p>}
    <dialog ref={dialogRef} className={styles.imageLightbox} aria-labelledby={`${id}-preview-title`} onCancel={event => { event.preventDefault(); setPreview(false); }}>
      <header><h2 id={`${id}-preview-title`}>{label}</h2><button type="button" className={styles.secondaryButton} onClick={() => setPreview(false)}>Close preview</button></header>
      {hasImage && <Image src={value} alt={`${label} full preview`} width={1600} height={1200} unoptimized style={{ objectFit: "contain", width: "100%", height: "min(70dvh, 800px)" }} />}
    </dialog>
  </div>;
}
