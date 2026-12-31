"use client";

import { useState } from "react";
import styles from "./blog.module.css";

/** Shows only the thumbnail until it is clicked, so the page stays light and YouTube sets no cookies on load. */
export function YouTube({ id, title }: { id: string; title: string }) {
  const [open, setOpen] = useState(false);
  if (open) return <iframe className={styles.embed} src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`} title={title} allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />;
  return (
    <button type="button" className={styles.embed} onClick={() => setOpen(true)} aria-label={`Play video: ${title}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- a small external thumbnail */}
      <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" loading="lazy" decoding="async" />
      <span className={styles.embedPlay}><svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg></span>
    </button>
  );
}
