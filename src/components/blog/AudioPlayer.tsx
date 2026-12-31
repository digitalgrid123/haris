"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./blog.module.css";

const clock = (seconds: number) => (Number.isFinite(seconds) ? `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}` : "0:00");
const speeds = [1, 1.25, 1.5, 2];

export function AudioPlayer({ src, title }: { src: string; title: string }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [length, setLength] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [failed, setFailed] = useState(false);

  // The file's details can load before React attaches its listeners.
  useEffect(() => {
    const element = audio.current;
    if (!element) return;
    const read = () => { if (Number.isFinite(element.duration)) setLength(element.duration); };
    read();
    element.addEventListener("loadedmetadata", read);
    element.addEventListener("durationchange", read);
    return () => { element.removeEventListener("loadedmetadata", read); element.removeEventListener("durationchange", read); };
  }, []);

  function toggle() {
    const element = audio.current;
    if (!element) return;
    if (element.paused) element.play().catch(() => setFailed(true)); else element.pause();
  }

  return (
    <figure className={styles.audio}>
      <audio ref={audio} src={src} preload="metadata" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)} onError={() => setFailed(true)} />
      <button type="button" className={styles.play} onClick={toggle} aria-label={`${playing ? "Pause" : "Play"} ${title}`}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">{playing ? <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" /> : <path d="M8 5v14l11-7z" />}</svg>
      </button>
      <div className={styles.audioBody}>
        <figcaption>{title}</figcaption>
        {failed ? <a href={src}>Open the audio file</a> : <input type="range" min={0} max={length || 1} step={0.1} value={Math.min(time, length || 1)} aria-label="Seek" aria-valuetext={`${clock(time)} of ${clock(length)}`} style={{ "--played": `${length ? (time / length) * 100 : 0}%` } as React.CSSProperties} onChange={(event) => { const next = Number(event.target.value); if (audio.current) audio.current.currentTime = next; setTime(next); }} />}
      </div>
      <span className={styles.clock}>{clock(time)} / {clock(length)}</span>
      <button type="button" className={styles.speed} aria-label={`Playback speed ${speed}×`} onClick={() => { const next = speeds[(speeds.indexOf(speed) + 1) % speeds.length]; setSpeed(next); if (audio.current) audio.current.playbackRate = next; }}>{speed}×</button>
    </figure>
  );
}
