import { EmptyState } from "@/components/media/EmptyState";

export default function TopRatedComicsPage() {
  return (
    <main className="mx-auto min-h-screen max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="mb-6 text-4xl font-black text-white light:text-ink">Top Rated Comics</h1>
      <EmptyState
        title="Ratings are not available yet"
        body="Comic Book Roundup ratings will appear here after scheduled enrichment stores high-confidence cached results."
      />
    </main>
  );
}
