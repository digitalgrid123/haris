import type { Metadata, Viewport } from "next";
import { Funnel_Display, Geist, Inter } from "next/font/google";
import { person, site } from "@/config/site";
import { robotsFor, siteName } from "@/server/services/page-seo";
import { MotionRoot } from "@/components/motion/MotionRoot";
import { PublicExperience } from "@/components/intro/PublicExperience";
import { Analytics } from "@/components/analytics/Analytics";
import { ContactLinks } from "@/components/layout/ContactLinks";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

const funnelDisplay = Funnel_Display({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-funnel-display",
});

const geist = Geist({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-geist",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: siteName, template: `%s | ${person.fullName}` },
  description: site.description,
  applicationName: siteName,
  authors: [{ name: person.fullName, url: `${site.url}/` }],
  creator: person.fullName,
  publisher: person.fullName,
  category: "technology",
  alternates: { types: { "text/markdown": "/llms.txt" } },
  formatDetection: { telephone: false, address: false, email: false },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName,
    title: siteName,
    description: site.description,
  },
  twitter: {
    card: "summary_large_image",
    title: siteName,
    description: site.description,
  },
  robots: robotsFor(site.isConfigured, site.isConfigured),
  verification: {
    ...(process.env.GOOGLE_SITE_VERIFICATION?.trim() ? { google: process.env.GOOGLE_SITE_VERIFICATION.trim() } : {}),
    ...(process.env.BING_SITE_VERIFICATION?.trim() ? { other: { "msvalidate.01": process.env.BING_SITE_VERIFICATION.trim() } } : {}),
  },
};

export const viewport: Viewport = {
  colorScheme: "light",
  themeColor: "#f5f7ff",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${funnelDisplay.variable} ${geist.variable}`}>
      <body><MotionRoot><PublicExperience>{children}</PublicExperience></MotionRoot><ContactLinks /><Analytics /></body>
    </html>
  );
}
