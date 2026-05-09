"use client";

import { RotateCcw } from "lucide-react";

export default function ErrorBoundary({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <section className="max-w-md text-center">
        <p className="text-sm uppercase tracking-[0.24em] text-punch">Error</p>
        <h1 className="mt-3 text-3xl font-black">The pull list jammed.</h1>
        <p className="mt-3 text-sm text-white/65">{error.message || "Something went wrong."}</p>
        <button
          onClick={reset}
          className="mt-6 inline-flex items-center gap-2 rounded-md bg-accent px-4 py-2 text-sm font-bold text-ink transition hover:bg-white"
        >
          <RotateCcw size={16} />
          Retry
        </button>
      </section>
    </main>
  );
}
