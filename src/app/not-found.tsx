import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <section className="max-w-md text-center">
        <p className="text-sm uppercase tracking-[0.24em] text-cyan">404</p>
        <h1 className="mt-3 text-3xl font-black">Week not found</h1>
        <Link
          href="/"
          className="mt-6 inline-flex rounded-md bg-accent px-4 py-2 text-sm font-bold text-ink transition hover:bg-white"
        >
          This Week
        </Link>
      </section>
    </main>
  );
}
