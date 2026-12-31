"use client";

import { useEffect, useState } from "react";
import type { Heading } from "./Markdown";

export function Outline({ headings }: { headings: Heading[] }) {
  const [active, setActive] = useState(headings[0]?.id);
  useEffect(() => {
    const elements = headings.map((heading) => document.getElementById(heading.id)).filter((element): element is HTMLElement => Boolean(element));
    let frame = 0;
    const update = () => {
      frame = 0;
      setActive((elements.findLast((element) => element.getBoundingClientRect().top < 140) || elements[0])?.id);
    };
    const onScroll = () => { frame ||= requestAnimationFrame(update); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { cancelAnimationFrame(frame); window.removeEventListener("scroll", onScroll); };
  }, [headings]);
  return <ol>{headings.map((heading) => <li key={heading.id} data-depth={heading.depth}><a href={`#${heading.id}`} aria-current={heading.id === active ? "location" : undefined}>{heading.text}</a></li>)}</ol>;
}
