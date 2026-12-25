import type { Metadata, Viewport } from "next";
import { Funnel_Display, Geist, Inter } from "next/font/google";
import { site } from "@/config/site";
import { MotionRoot } from "@/components/motion/MotionRoot";
import { PublicExperience } from "@/components/intro/PublicExperience";
import { Analytics } from "@/components/analytics/Analytics";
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
  title: { default: `${site.name} — Portfolio`, template: `%s | ${site.name}` },
  description: site.description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: `${site.name} — Portfolio`,
    title: `${site.name} — Portfolio`,
    description: site.description,
  },
  twitter: {
    card: "summary",
    title: `${site.name} — Portfolio`,
    description: site.description,
  },
  robots: { index: site.isConfigured, follow: site.isConfigured },
  ...(process.env.GOOGLE_SITE_VERIFICATION?.trim() ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION.trim() } } : {}),
};

export const viewport: Viewport = {
  colorScheme: "light",
  themeColor: "#f5f7ff",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${funnelDisplay.variable} ${geist.variable}`}>
      <body><MotionRoot><PublicExperience>{children}</PublicExperience></MotionRoot><Analytics /></body>
    </html>
  );
}
