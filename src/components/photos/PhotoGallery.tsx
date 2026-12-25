"use client";

import { Arrow } from "@/components/ui/Arrow";

import Image from "next/image";
import Link from "next/link";
import emptyStyles from "@/components/work/SelectedWork.module.css";
import { useCallback, useEffect, useRef, useState } from "react";
import type { PortfolioPhoto } from "@/config/photos";
import { WebGLGallery } from "./WebGLGallery";
import styles from "./PhotoGallery.module.css";

export function PhotoGallery({ photos }: { photos: PortfolioPhoto[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState(0);
  const [eligible, setEligible] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const showInteractive = eligible;

  useEffect(() => {
    const query = matchMedia("(min-width: 768px) and (prefers-reduced-motion: no-preference)");
    const update = () => { setEligible(query.matches); setReady(false); setFailed(false); };
    const frame = requestAnimationFrame(update);
    query.addEventListener("change", update);
    return () => { cancelAnimationFrame(frame); query.removeEventListener("change", update); };
  }, []);

  const reportReady = useCallback((value: boolean) => { setReady(value); setFailed(!value); }, []);

  const open = useCallback((index: number) => {
    setSelected(index);
    dialog.current?.showModal();
  }, []);

  function move(step: number) {
    setSelected((index) => (index + step + photos.length) % photos.length);
  }

  const visible = Math.min(selected, Math.max(0, photos.length - 1));
  if (!photos.length) return <section className={emptyStyles.empty} aria-labelledby="gallery-empty-title">
    <div className={emptyStyles.emptyArtwork} aria-hidden="true"><div><svg width="56" height="56" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><rect x="7" y="7" width="34" height="34" rx="6" /><circle cx="17" cy="17" r="3" /><path d="m7 33 10-10 9 9 6-6 9 9" /></svg></div><span>Little moments. Soon shared.</span></div>
    <div className={emptyStyles.emptyCopy}>
      <span className={emptyStyles.emptyBadge}><i aria-hidden="true" /> A collection in the making</span>
      <h2 id="gallery-empty-title">New moments are on the way<span>.</span></h2>
      <p>This space will hold moments, places, and little things worth noticing. No photos have been published yet.</p>
      <div className={emptyStyles.emptyActions}><Link href="/#contact">Let?s talk <Arrow direction="up-right" /></Link><Link href="/about">A little about me <Arrow /></Link></div>
    </div>
  </section>;

  return (
    <>
      <div className={styles.galleryStage} data-ready={showInteractive && ready} data-failed={failed}>
      {showInteractive && <WebGLGallery photos={photos} onOpen={open} onReady={reportReady} />}
      <div className={styles.gallery} hidden={showInteractive && ready}>
        {photos.map((photo, index) => <button type="button" key={photo.src} className={styles.photo} onClick={() => open(index)} aria-label={`Open photo: ${photo.alt}`}><Image src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} sizes="(max-width: 640px) 45vw, (max-width: 992px) 30vw, 20vw" /></button>)}
      </div>
      </div>
      <dialog className={styles.dialog} ref={dialog} aria-label="Photo preview" onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }} onKeyDown={(event) => { if (event.key === "ArrowLeft") move(-1); if (event.key === "ArrowRight") move(1); if (event.key === "Escape") dialog.current?.close(); }}>
        <div className={styles.viewer}>
          <button type="button" className={styles.close} aria-label="Close photo preview" onClick={() => dialog.current?.close()}>×</button>
          <Image src={photos[visible].src} alt={photos[visible].alt} width={photos[visible].width} height={photos[visible].height} className={styles.fullImage} sizes="90vw" />
          <div className={styles.controls}>
            <button type="button" aria-label="Previous photo" onClick={() => move(-1)}><Arrow direction="left" /></button>
            <p>{photos[visible].alt}<span>{visible + 1} / {photos.length}</span></p>
            <button type="button" aria-label="Next photo" onClick={() => move(1)}><Arrow /></button>
          </div>
        </div>
      </dialog>
    </>
  );
}
