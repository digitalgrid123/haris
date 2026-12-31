"use client";

import { useState } from "react";

export function CopyLink({ url }: { url: string }) {
  const [label, setLabel] = useState("Copy link");
  return <button type="button" onClick={async () => {
    try { await navigator.clipboard.writeText(url); setLabel("Copied"); } catch { setLabel("Could not copy"); }
    setTimeout(() => setLabel("Copy link"), 1800);
  }}><span aria-live="polite">{label}</span></button>;
}
