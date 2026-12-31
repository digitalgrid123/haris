"use client";

import Script from "next/script";
import { Analytics as VercelAnalytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { Tracker } from "./Tracker";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

const measurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim();

function trackOutboundClick(event: MouseEvent) {
  if (event.type === "auxclick" && event.button !== 1) return;
  if (!(event.target instanceof Element)) return;
  const link = event.target.closest("a[href]");
  if (!(link instanceof HTMLAnchorElement)) return;
  let url: URL;
  try {
    url = new URL(link.href, window.location.href);
  } catch {
    return;
  }
  const isMail = url.protocol === "mailto:" || url.protocol === "tel:";
  if (!isMail && (!["http:", "https:"].includes(url.protocol) || url.hostname === window.location.hostname)) return;
  window.gtag?.("event", isMail ? "contact_click" : "outbound_click", {
    link_url: isMail ? url.protocol.slice(0, -1) : url.href,
    link_domain: isMail ? undefined : url.hostname,
    link_text: link.textContent?.trim().slice(0, 100) || link.getAttribute("aria-label") || undefined,
    page_path: window.location.pathname,
    transport_type: "beacon",
  });
}

export function Analytics() {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");

  useEffect(() => {
    if (!measurementId || isAdmin) return;
    document.addEventListener("click", trackOutboundClick, { capture: true });
    document.addEventListener("auxclick", trackOutboundClick, { capture: true });
    return () => {
      document.removeEventListener("click", trackOutboundClick, { capture: true });
      document.removeEventListener("auxclick", trackOutboundClick, { capture: true });
    };
  }, [isAdmin]);

  if (isAdmin) return null;
  if (!measurementId) return <><Tracker /><VercelAnalytics /><SpeedInsights /></>;

  return (
    <>
      <Tracker />
      <VercelAnalytics /><SpeedInsights />
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`} strategy="afterInteractive" />
      <Script id="ga-init" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config',${JSON.stringify(measurementId)});`}
      </Script>
    </>
  );
}
