"use client";

import Image from "next/image";
import { useSyncExternalStore } from "react";
import styles from "./blog.module.css";

// The drawings (SVG) move gently. One choice pauses all of them, and is remembered on this device.
const KEY = "blog-drawings-paused";
const listeners = new Set<() => void>();
let memory = false;
const read = () => { try { return localStorage.getItem(KEY) === "1"; } catch { return memory; } };
const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };
const usePaused = () => useSyncExternalStore(subscribe, read, () => false);
function toggle() {
  memory = !read();
  try { localStorage.setItem(KEY, memory ? "1" : "0"); } catch {}
  listeners.forEach((listener) => listener());
}

type Props = { src: string; alt: string; sizes: string; width?: number; height?: number; eager?: boolean; control?: boolean };

/** A cover or diagram. Drawings contain a "#still" view, which shows the finished picture without motion. */
export function Sketch({ src, alt, sizes, width, height, eager, control }: Props) {
  const paused = usePaused();
  const moving = src.endsWith(".svg");
  return (
    <>
      <Image key={paused ? "still" : "moving"} src={moving && paused ? `${src}#still` : src} alt={alt} unoptimized={moving} {...(width && height ? { width, height } : { fill: true })} sizes={sizes} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : undefined} />
      {moving && control && <button type="button" className={styles.motion} onClick={toggle} aria-label={paused ? "Play drawing animations" : "Pause drawing animations"}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">{paused ? <path d="M8 5v14l11-7z" /> : <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />}</svg>
      </button>}
    </>
  );
}
