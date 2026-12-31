"use client";

import { BackLink } from "@/components/ui/BackLink";

export default function PublicError({ reset }: { reset: () => void }) {
  return <main className="container-shell py-24"><h1 className="text-3xl font-semibold">This page could not load.</h1><p className="my-6 text-secondary">Please try again in a moment.</p><div className="flex flex-wrap items-center gap-3"><button type="button" className="min-h-11 rounded-full bg-foreground px-6 text-sm font-medium text-surface" onClick={reset}>Try again</button><BackLink href="/">Back to home</BackLink></div></main>;
}
