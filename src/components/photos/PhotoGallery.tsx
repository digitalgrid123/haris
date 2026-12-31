"use client";

import { Arrow } from "@/components/ui/Arrow";

import Image from "next/image";
import { EmptyState } from "@/components/ui/EmptyState";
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
  // The moving wall repeats its photos to fill the screen, so it needs a few different ones.
  const few = photos.length < 4;
  const showInteractive = eligible && !few;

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
  if (!photos.length) return <EmptyState icon="photos" note="Little moments. Soon shared." badge="A collection in the making" title="New moments are on the way" primary={{ href: "/#contact", label: "Let’s talk" }} secondary={{ href: "/about", label: "A little about me" }}>This space will hold moments, places, and little things worth noticing. No photos have been published yet.</EmptyState>;

  return (
    <>
      <div className={styles.galleryStage} data-ready={showInteractive && ready} data-failed={failed} data-few={few}>
      {showInteractive && <WebGLGallery photos={photos} onOpen={open} onReady={reportReady} />}
      <div className={styles.gallery} hidden={showInteractive && ready}>
        {photos.map((photo, index) => <button type="button" key={photo.src} className={styles.photo} onClick={() => open(index)} aria-label={`Open photo: ${photo.alt}`}><Image src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} style={few ? { aspectRatio: `${photo.width} / ${photo.height}` } : undefined} sizes={few ? "(max-width: 640px) 90vw, 480px" : "(max-width: 640px) 45vw, (max-width: 992px) 30vw, 20vw"} /></button>)}
      </div>
      </div>
      <dialog className={styles.dialog} ref={dialog} aria-label="Photo preview" onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }} onKeyDown={(event) => { if (event.key === "ArrowLeft") move(-1); if (event.key === "ArrowRight") move(1); if (event.key === "Escape") dialog.current?.close(); }}>
        <div className={styles.viewer}>
          <button type="button" className={styles.close} aria-label="Close photo preview" onClick={() => dialog.current?.close()}>×</button>
          <Image src={photos[visible].src} alt={photos[visible].alt} width={photos[visible].width} height={photos[visible].height} className={styles.fullImage} sizes="90vw" />
          <div className={styles.controls}>
            {photos.length > 1 && <button type="button" aria-label="Previous photo" onClick={() => move(-1)}><Arrow direction="left" /></button>}
            <p>{photos[visible].alt}{photos.length > 1 && <span>{visible + 1} / {photos.length}</span>}</p>
            {photos.length > 1 && <button type="button" aria-label="Next photo" onClick={() => move(1)}><Arrow /></button>}
          </div>
        </div>
      </dialog>
    </>
  );
}
