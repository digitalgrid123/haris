import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found", robots: { index: false, follow: true } };

export default function NotFound() {
  return (
    <main className="container-shell flex flex-col items-start gap-6 py-section">
      <h1 className="text-heading font-semibold tracking-tight">Page not found</h1>
      <p className="text-secondary">The page you’re looking for isn’t available.</p>
      <Link href="/" className="inline-flex min-h-11 items-center underline underline-offset-4">
        Return home
      </Link>
    </main>
  );
}
