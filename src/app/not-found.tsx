import type { Metadata } from "next";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { EmptyState } from "@/components/ui/EmptyState";

export const metadata: Metadata = { title: "Page not found", robots: { index: false, follow: true } };

export default function NotFound() {
  return (
    <>
      <Header />
      <main id="home" className="container-shell py-section">
        <EmptyState heading="h1" icon="lost" note="Error 404" badge="Page not found" title="We can’t find this page" primary={{ href: "/", label: "Go to homepage" }} secondary={{ href: "/work", label: "See my work" }}>
          The address may be mistyped, or the page may no longer exist. Everything else is still where it should be.
        </EmptyState>
      </main>
      <Footer />
    </>
  );
}
