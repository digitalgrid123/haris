"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

// First-party, cookie-free visitor tracking. Sends page views, clicks, and how long and how far each page was
// read to /api/pulse. Nothing is stored in the browser; the server derives an anonymous, daily-rotating visitor id.
const ENDPOINT = "/api/pulse";
type Payload = Record<string, unknown>;

function send(events: Payload[]) {
  if (!events.length) return;
  const body = JSON.stringify(events);
  try {
    if (navigator.sendBeacon?.(ENDPOINT, new Blob([body], { type: "application/json" }))) return;
  } catch {}
  fetch(ENDPOINT, { method: "POST", body, headers: { "Content-Type": "application/json" }, keepalive: true, credentials: "same-origin" }).catch(() => undefined);
}

const newId = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

function scrollDepth() {
  const doc = document.documentElement;
  const scrollable = doc.scrollHeight - window.innerHeight;
  return scrollable <= 0 ? 100 : Math.round(Math.min(100, (window.scrollY / scrollable) * 100));
}

function describeClick(target: EventTarget | null): Payload | null {
  if (!(target instanceof Element)) return null;
  const element = target.closest("a[href], button, [data-track]");
  if (!element || element.closest("[data-no-track]")) return null;
  const label = (element.getAttribute("data-track") || element.getAttribute("aria-label") || element.textContent || element.getAttribute("title") || "").replace(/\s+/g, " ").trim().slice(0, 80);
  const section = element.closest("section[id], [data-section]")?.getAttribute("data-section") || element.closest("section[id]")?.id || "";
  if (element instanceof HTMLAnchorElement) {
    let url: URL;
    try { url = new URL(element.href, location.href); } catch { return null; }
    if (url.protocol === "mailto:" || url.protocol === "tel:") return { kind: "contact", label, href: url.protocol, section };
    if (!/^https?:$/.test(url.protocol)) return null;
    const download = element.hasAttribute("download") || /\.(pdf|zip|docx?)$/i.test(url.pathname);
    if (url.host !== location.host) return { kind: download ? "download" : "outbound", label, href: `${url.origin}${url.pathname}`, section };
    if (url.hash && url.pathname === location.pathname) return { kind: "internal", label, href: url.pathname, section };
    return { kind: download ? "download" : "internal", label, href: url.pathname, section };
  }
  return { kind: "button", label, section };
}

export function Tracker() {
  const pathname = usePathname();
  const view = useRef({ pv: "", path: "", visibleSince: 0, seconds: 0, scroll: 0, entry: true });

  // Engagement is reported as time-visible deltas, so switching tabs back and forth is never double counted.
  const flushEngagement = () => {
    const current = view.current;
    if (!current.pv) return;
    if (current.visibleSince) { current.seconds += (Date.now() - current.visibleSince) / 1000; current.visibleSince = document.visibilityState === "visible" ? Date.now() : 0; }
    current.scroll = Math.max(current.scroll, scrollDepth());
    const seconds = Math.round(current.seconds);
    if (seconds >= 1 || current.scroll > 0) send([{ type: "engage", pv: current.pv, path: current.path, seconds, scroll: current.scroll }]);
    current.seconds = 0;
  };

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin")) return;
    const previous = view.current;
    if (previous.pv) flushEngagement();
    const entry = previous.entry;
    view.current = { pv: newId(), path: pathname, visibleSince: document.visibilityState === "visible" ? Date.now() : 0, seconds: 0, scroll: 0, entry: false };
    send([{ type: "pageview", pv: view.current.pv, path: pathname, entry, title: document.title, referrer: entry ? document.referrer : "", search: entry ? location.search : "", lang: navigator.language, screen: window.innerWidth }]);
  }, [pathname]);

  // Blog post cards ([data-post]) count as shown once per page view, after a full second at least half on screen.
  useEffect(() => {
    const cards = document.querySelectorAll<HTMLElement>("[data-post]");
    if (!cards.length || pathname?.startsWith("/admin")) return;
    const timers = new Map<Element, ReturnType<typeof setTimeout>>();
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        clearTimeout(timers.get(target));
        if (!isIntersecting) continue;
        timers.set(target, setTimeout(() => {
          if (document.visibilityState !== "visible") return;
          observer.unobserve(target);
          send([{ type: "impression", pv: view.current.pv, path: view.current.path, href: (target as HTMLElement).dataset.post }]);
        }, 1000));
      }
    }, { threshold: 0.5 });
    cards.forEach((card) => observer.observe(card));
    return () => { observer.disconnect(); timers.forEach((timer) => clearTimeout(timer)); };
  }, [pathname]);

  useEffect(() => {
    let frame = 0;
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(() => { frame = 0; view.current.scroll = Math.max(view.current.scroll, scrollDepth()); }); };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") flushEngagement();
      else view.current.visibleSince = Date.now();
    };
    const onClick = (event: MouseEvent) => {
      if (event.type === "auxclick" && event.button !== 1) return;
      if (location.pathname.startsWith("/admin") || !view.current.pv) return;
      const click = describeClick(event.target);
      if (click) send([{ type: "click", pv: view.current.pv, path: view.current.path, ...click }]);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", flushEngagement);
    document.addEventListener("click", onClick, { capture: true });
    document.addEventListener("auxclick", onClick, { capture: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", flushEngagement);
      document.removeEventListener("click", onClick, { capture: true });
      document.removeEventListener("auxclick", onClick, { capture: true });
    };
  }, []);

  return null;
}
