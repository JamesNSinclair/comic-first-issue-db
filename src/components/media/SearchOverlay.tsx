"use client";

import { Search } from "lucide-react";
import { useState } from "react";
import useSWR from "swr";

import { ErrorState } from "@/components/media/ErrorState";
import { MediaGrid } from "@/components/media/MediaGrid";
import type { MediaItem } from "@/types/media";

async function fetcher<T>(url: string): Promise<T> {
  const response = await fetch(url);
  const body = await response.json();
  if (!response.ok) {
    throw new Error(body.error ?? "Search failed");
  }

  return body;
}

export function SearchOverlay() {
  const [query, setQuery] = useState("");
  const url = query.trim().length >= 2 ? `/api/media/search?q=${encodeURIComponent(query.trim())}` : null;
  const { data, error, isLoading } = useSWR<{ items: MediaItem[] }>(url, fetcher);

  return (
    <section className="space-y-6">
      <label className="relative block">
        <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/45 light:text-ink/45" size={20} />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search movies, TV, anime, and more"
          className="h-14 w-full rounded-md border border-white/10 bg-white/[0.06] pl-12 pr-4 text-lg font-bold text-white outline-none transition placeholder:text-white/40 focus:border-accent/70 light:border-black/10 light:bg-white light:text-ink"
        />
      </label>

      {error ? <ErrorState message={error.message} /> : null}
      {isLoading ? <p className="text-sm text-white/60 light:text-ink/60">Searching...</p> : null}
      {data ? (
        <MediaGrid items={data.items} emptyTitle="No results" emptyBody="Try another title, person, studio, or network." />
      ) : null}
    </section>
  );
}
