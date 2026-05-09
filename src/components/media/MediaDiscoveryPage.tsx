"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import useSWR from "swr";

import { ErrorState } from "@/components/media/ErrorState";
import { GenreFilter } from "@/components/media/GenreFilter";
import { HeroCarousel } from "@/components/media/HeroCarousel";
import { LoadingSkeleton } from "@/components/media/LoadingSkeleton";
import { MediaGrid } from "@/components/media/MediaGrid";
import type { MediaItem, MediaListResponse } from "@/types/media";

async function fetcher<T>(url: string): Promise<T> {
  const response = await fetch(url);
  const body = await response.json();
  if (!response.ok) {
    throw new Error(body.error ?? "Request failed");
  }

  return body;
}

export function MediaDiscoveryPage({
  title,
  endpoint,
  category,
  tabs,
  emptyBody
}: {
  title: string;
  endpoint: "movies" | "tv" | "anime";
  category: string;
  tabs: Array<{ href: string; label: string }>;
  emptyBody: string;
}) {
  const [genre, setGenre] = useState("");
  const [sort, setSort] = useState("release_date");
  const { data, error, isLoading } = useSWR<MediaListResponse>(`/api/media/${endpoint}?category=${category}`, fetcher);

  const genres = useMemo(() => Array.from(new Set((data?.items ?? []).flatMap((item) => item.genres))).sort(), [data]);

  const items = useMemo(() => {
    const filtered = (data?.items ?? []).filter((item) => !genre || item.genres.includes(genre));
    return [...filtered].sort((a: MediaItem, b: MediaItem) => {
      if (sort === "title") {
        return a.title.localeCompare(b.title);
      }
      return (a.releaseDate ?? "9999").localeCompare(b.releaseDate ?? "9999");
    });
  }, [data, genre, sort]);

  return (
    <main className="min-h-screen pb-16">
      <HeroCarousel items={data?.items ?? []} title={title} />

      <section className="mx-auto max-w-7xl space-y-6 px-4 pt-6 sm:px-6 lg:px-8">
        <div className="flex gap-2 overflow-x-auto">
          {tabs.map((tab) => (
            <Link
              key={tab.href}
              href={tab.href}
              className="shrink-0 rounded-md border border-white/10 bg-white/[0.05] px-3 py-2 text-sm font-bold text-white/75 transition hover:border-accent/60 hover:text-white light:border-black/10 light:text-ink/75"
            >
              {tab.label}
            </Link>
          ))}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex gap-2">
            <GenreFilter genres={genres} value={genre} onChange={setGenre} />
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              className="h-10 rounded-md border border-white/10 bg-white/[0.06] px-3 text-sm font-bold text-white outline-none light:border-black/10 light:bg-white light:text-ink"
            >
              <option value="release_date">Release date</option>
              <option value="title">Title</option>
            </select>
          </div>
          {data && !data.configured ? (
            <p className="text-sm text-accent">Add TMDB credentials to load live {endpoint} data.</p>
          ) : null}
        </div>

        {error ? <ErrorState message={error.message} /> : null}
        {isLoading ? <LoadingSkeleton count={18} /> : null}
        {data ? <MediaGrid items={items} emptyTitle="Nothing found" emptyBody={emptyBody} /> : null}
      </section>
    </main>
  );
}
