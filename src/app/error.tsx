"use client";

import Link from "next/link";

export default function PublicError({ reset }: { reset: () => void }) {
  return <main className="container-shell py-24"><h1 className="text-3xl font-semibold">This page could not load.</h1><p className="my-6 text-secondary">Please try again in a moment.</p><button type="button" className="rounded-full border border-border bg-surface px-6 py-3" onClick={reset}>Try again</button><Link className="ml-6 underline" href="/">Back to home</Link></main>;
}
