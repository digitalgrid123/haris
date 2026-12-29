"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

const ContentReady = createContext<() => void>(() => {});

/** Render last inside a Suspense boundary: it tells MotionRoot to scan again once that content is on the page. */
export function MotionReady() {
  const notify = useContext(ContentReady);
  useEffect(() => { notify(); }, [notify]);
  return null;
}

export function MotionRoot({ children }: { children: ReactNode }) {
  const scope = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const [contentVersion, setContentVersion] = useState(0);
  const contentReady = useCallback(() => setContentVersion((version) => version + 1), []);
  useGSAP(() => {
    const root = scope.current;
    if (!root) return;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const cleanups: Array<() => void> = [];
      const context = gsap.context(() => {}, root);
      const compact = matchMedia("(max-width: 767px)").matches;
      const finishers = new Map<Element, gsap.core.Timeline>();
      const observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          observer.unobserve(entry.target);
          context.add(() => {
            const element = entry.target as HTMLElement;
            const timeline = gsap.timeline({ defaults: { ease: "power3.out", duration: 0.65 } });
            finishers.set(element, timeline);
            if (element.dataset.motion === "project") {
              const line = element.querySelector("[data-project-line]");
              const number = element.querySelector("[data-project-number]");
              const preview = element.querySelector("[data-variant] > div");
              const identity = element.querySelector("[data-project-identity]");
              if (line) timeline.from(line, { scaleX: 0, transformOrigin: "left", duration: 0.75, clearProps: "transform" }, 0);
              if (number) timeline.from(number, { yPercent: 100, duration: 0.5, clearProps: "transform" }, 0.08);
              if (preview && !compact) timeline.from(preview, { y: 32, rotation: -0.7, duration: 0.85, clearProps: "transform" }, 0.06);
              if (identity) timeline.from(identity, { x: 12, opacity: 0, duration: 0.4, clearProps: "transform,opacity" }, 0.12);
            }
            timeline.eventCallback("onComplete", () => {
              const targets = [...element.querySelectorAll("[data-project-line], [data-project-number], [data-project-identity], [data-variant] > div")];
              if (targets.length) gsap.set(targets, { clearProps: "transform,transformOrigin,opacity" });
            });
          });
        }
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
      root.querySelectorAll<HTMLElement>('[data-motion="project"]').forEach((element) => {
        if (element.getBoundingClientRect().bottom <= 0) return;
        observer.observe(element);
        const finish = () => { observer.unobserve(element); finishers.get(element)?.progress(1); };
        element.addEventListener("focusin", finish);
        cleanups.push(() => element.removeEventListener("focusin", finish));
      });
      const revealObserver = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          revealObserver.unobserve(entry.target);
          (entry.target as HTMLElement).dataset.revealed = "";
        }
      }, { threshold: 0.5 });
      root.querySelectorAll<HTMLElement>("[data-motion-reveal]").forEach((element) => revealObserver.observe(element));
      cleanups.push(() => revealObserver.disconnect());
      root.querySelectorAll<HTMLElement>("a, button:not(:disabled)").forEach((control) => {
        const arrow = control.querySelector<HTMLElement>("[data-ui-arrow]");
        if (!arrow) return;
        const fly = gsap.timeline({ paused: true });
        const direction = arrow.dataset.direction;
        const x = direction === "left" ? -1 : direction === "down" ? 0 : 1;
        const y = direction === "up-right" ? -1 : direction === "down" ? 1 : 0;
        fly.to(arrow, { x: x * 12, y: y * 12, opacity: 0, duration: 0.15, ease: "power2.in" })
          .set(arrow, { x: x * -10, y: y * -10 })
          .to(arrow, { x: 0, y: 0, opacity: 1, duration: 0.25, ease: "power3.out", clearProps: "transform,opacity" });
        const enter = () => { if (!fly.isActive()) fly.restart(); };
        control.addEventListener("pointerenter", enter);
        control.addEventListener("focus", enter);
        cleanups.push(() => { control.removeEventListener("pointerenter", enter); control.removeEventListener("focus", enter); });
      });
      return () => { observer.disconnect(); cleanups.forEach((cleanup) => cleanup()); context.revert(); };
    });
    return () => media.revert();
  }, { scope, dependencies: [pathname, contentVersion], revertOnUpdate: true });
  return <ContentReady.Provider value={contentReady}><div ref={scope} style={{ display: "contents" }}>{children}</div></ContentReady.Provider>;
}
