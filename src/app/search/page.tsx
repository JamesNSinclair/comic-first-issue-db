import { SearchOverlay } from "@/components/media/SearchOverlay";

export default function SearchPage() {
  return (
    <main className="mx-auto min-h-screen max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="mb-6 text-4xl font-black text-white light:text-ink">Search Fandom Roundup</h1>
      <SearchOverlay />
    </main>
  );
}
