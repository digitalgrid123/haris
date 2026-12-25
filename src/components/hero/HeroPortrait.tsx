"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import styles from "./HeroPortrait.module.css";

export function HeroPortrait({ alt = "Head-and-shoulders portrait of Haris wearing round glasses and a black polo.", name = "Haris", monochrome = "/images/haris-editorial-monochrome-v2.webp", color = "/images/haris-editorial-color-v2.webp" }: { alt?: string; name?: string; monochrome?: string; color?: string }) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const frameRef = useRef<number | null>(null);
  const positionRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const [isRevealed, setIsRevealed] = useState(false);
  useEffect(() => () => { if (frameRef.current !== null) cancelAnimationFrame(frameRef.current); }, []);
  function stopFollowing() { if (frameRef.current !== null) cancelAnimationFrame(frameRef.current); frameRef.current = null; }
  function followPointer() {
    const position = positionRef.current;
    position.x += (position.targetX - position.x) * 0.24;
    position.y += (position.targetY - position.y) * 0.24;
    buttonRef.current?.style.setProperty("--pointer-x", position.x + "px");
    buttonRef.current?.style.setProperty("--pointer-y", position.y + "px");
    if (Math.abs(position.targetX - position.x) + Math.abs(position.targetY - position.y) > 0.1) frameRef.current = requestAnimationFrame(followPointer);
    else frameRef.current = null;
  }
  function updatePointer(event: PointerEvent<HTMLButtonElement>, snap = false) {
    if (event.pointerType === "touch" || !window.matchMedia("(any-hover: hover)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const position = positionRef.current;
    position.targetX = event.clientX - bounds.left;
    position.targetY = event.clientY - bounds.top;
    if (snap) {
      stopFollowing(); position.x = position.targetX; position.y = position.targetY;
      event.currentTarget.style.setProperty("--pointer-x", position.x + "px");
      event.currentTarget.style.setProperty("--pointer-y", position.y + "px");
    } else if (frameRef.current === null) frameRef.current = requestAnimationFrame(followPointer);
  }
  function enterPortrait(event: PointerEvent<HTMLButtonElement>) {
    if (event.pointerType === "touch" || !window.matchMedia("(any-hover: hover)").matches) return;
    updatePointer(event, true); setIsHovered(true);
  }
  function leavePortrait() { stopFollowing(); setIsHovered(false); }
  const primary = monochrome || color;
  if (!primary) return <figure className={styles.figure}><div className={styles.placeholder} role="img" aria-label={`Portrait placeholder for ${name}`}><span>{name.charAt(0)}</span><small>Portrait coming soon</small></div></figure>;
  if (!monochrome || !color || monochrome === color) return <figure className={styles.figure}><div className={styles.portrait}><Image src={primary} alt={alt} width={1254} height={1254} sizes="(min-width: 900px) 400px, 70vw" preload className={styles.image} /></div></figure>;
  return <figure className={styles.figure}><button ref={buttonRef} type="button" className={styles.portrait} data-hovered={isHovered} data-revealed={isRevealed} aria-label={`Show ${name}'s portrait in full color`} aria-pressed={isRevealed}
    onPointerEnter={enterPortrait} onPointerMove={updatePointer} onPointerLeave={leavePortrait} onPointerCancel={leavePortrait}
    onClick={() => { setIsRevealed((revealed) => !revealed); setIsHovered(false); stopFollowing(); }}
    onKeyDown={(event) => { if (event.key === "Escape") { setIsRevealed(false); leavePortrait(); } }}>
    <Image src={monochrome} alt={alt} width={1254} height={1254} sizes="(min-width: 900px) 400px, (min-width: 640px) 45vw, (min-width: 432px) 400px, calc(100vw - 32px)" preload className={styles.image} />
    <span className={styles.photo} aria-hidden="true"><Image src={color} alt="" width={1254} height={1254} sizes="(min-width: 900px) 400px, (min-width: 640px) 45vw, (min-width: 432px) 400px, calc(100vw - 32px)" loading="eager" className={styles.image} /></span>
  </button></figure>;
}
