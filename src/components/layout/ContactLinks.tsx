"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const HASH = "#contact";
const section = () => document.getElementById("contact");

function show(element: HTMLElement, behavior: ScrollBehavior) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  element.scrollIntoView({ behavior: reduced ? "instant" : behavior });
  // Keyboard and screen-reader users continue from the contact section, as with a normal anchor.
  element.tabIndex = -1;
  element.style.outline = "none";
  element.focus({ preventScroll: true });
}

const userInput = ["wheel", "touchstart", "keydown", "pointerdown"] as const;

/**
 * Collapsing the opening cover or loading images can interrupt a smooth scroll part-way.
 * Once the page is still, continue to the section, unless the visitor has started scrolling themselves.
 */
function keepGoing(element: HTMLElement) {
  let previous = -1;
  let checks = 0;
  const timer = setInterval(() => {
    const still = window.scrollY === previous;
    previous = window.scrollY;
    if (!still) return;
    const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    if (Math.abs(element.getBoundingClientRect().top) < 60 || atEnd || (checks += 1) > 4) return stop();
    show(element, "smooth");
  }, 150);
  const stop = () => { clearInterval(timer); userInput.forEach((name) => window.removeEventListener(name, stop)); };
  userInput.forEach((name) => window.addEventListener(name, stop, { passive: true }));
  return stop;
}

/**
 * Contact links keep href="/#contact", so they work from any page, in a new tab and without JavaScript.
 * This takes visitors to the section and leaves a clean address without "#contact".
 */
export function ContactLinks() {
  const pathname = usePathname();

  // Already on a page with a contact section: scroll there and leave the address alone.
  useEffect(() => {
    let stop = () => {};
    const onClick = (event: MouseEvent) => {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !(event.target instanceof Element)) return;
      const link = event.target.closest<HTMLAnchorElement>("a[href]");
      const element = section();
      if (!link || !element || link.hash !== HASH || link.pathname !== location.pathname || link.host !== location.host) return;
      event.preventDefault(); // next/link skips its own navigation when the event is already handled
      stop();
      show(element, "smooth");
      stop = keepGoing(element);
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => { stop(); document.removeEventListener("click", onClick, { capture: true }); };
  }, []);

  // Arrived with "#contact" from another page or a shared link: wait until the content is shown, then tidy up.
  useEffect(() => {
    if (location.hash !== HASH) return;
    let timer: ReturnType<typeof setTimeout>;
    let tries = 0;
    let moved = false;
    const stop = () => { moved = true; };
    userInput.forEach((name) => window.addEventListener(name, stop, { passive: true }));
    const arrive = () => {
      const element = section();
      if (moved || location.hash !== HASH) return;
      if (!element?.getClientRects().length) { if ((tries += 1) < 100) timer = setTimeout(arrive, 100); return; }
      // The opening cover resets the scroll position once when it becomes ready, so go after it, then settle.
      timer = setTimeout(() => {
        if (moved) return;
        show(element, "instant");
        timer = setTimeout(() => {
          if (!moved) element.scrollIntoView({ behavior: "instant" });
          history.replaceState(null, "", location.pathname + location.search);
        }, 250);
      }, 120);
    };
    arrive();
    return () => { clearTimeout(timer); userInput.forEach((name) => window.removeEventListener(name, stop)); };
  }, [pathname]);

  return null;
}
