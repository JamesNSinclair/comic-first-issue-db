"use client";

import Link from "next/link";

import { DashboardSection } from "@/components/media/DashboardSection";
import { EmptyState } from "@/components/media/EmptyState";
import { ReleaseCalendar } from "@/components/media/ReleaseCalendar";
import { useLocalProfile } from "@/lib/profile/LocalProfileProvider";
import type { MediaItem } from "@/types/media";

export default function DashboardPage() {
  const { profile } = useLocalProfile();
  const tracked = Object.values(profile.tracking);
  const trackedItems: MediaItem[] = tracked.map((entry) => ({
    id: entry.mediaId,
    mediaType: entry.mediaType,
    externalSource: "local",
    externalId: entry.mediaId,
    title: entry.title,
    genres: [],
    releaseDate: null
  }));

  return (
    <main className="mx-auto min-h-screen max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <p className="text-sm font-black uppercase tracking-[0.24em] text-accent">Local Dashboard</p>
        <h1 className="mt-3 text-4xl font-black text-white light:text-ink">Coming Soon For You</h1>
        <p className="mt-2 max-w-2xl text-sm text-white/62 light:text-ink/62">
          Fandom Roundup uses your browser profile to build a private release dashboard with no signup.
        </p>
      </div>

      <DashboardSection title="Continue Watching / Reading">
        {tracked.length > 0 ? (
          <div className="grid gap-2">
            {tracked.map((entry) => (
              <Link
                key={entry.mediaId}
                href={`/${entry.mediaType === "film" ? "movies" : entry.mediaType}/${entry.mediaId}`}
                className="flex items-center justify-between rounded-md border border-white/10 bg-white/[0.04] px-3 py-2 text-sm light:border-black/10 light:bg-white/75"
              >
                <span className="font-bold text-white light:text-ink">{entry.title}</span>
                <span className="text-accent">{entry.status}</span>
              </Link>
            ))}
          </div>
        ) : (
          <EmptyState title="Nothing tracked yet" body="Use the status controls on media cards to build your local dashboard." />
        )}
      </DashboardSection>

      <DashboardSection title="Released This Week">
        <ReleaseCalendar items={trackedItems} />
      </DashboardSection>

      <DashboardSection title="From People You Follow">
        <EmptyState title="No followed people yet" body="Follow actors, directors, creators, and staff from entity pages as you discover them." />
      </DashboardSection>

      <DashboardSection title="From Studios You Follow">
        <EmptyState title="No followed studios yet" body="Follow publishers, studios, networks, and production companies to personalize future releases." />
      </DashboardSection>

      <DashboardSection title="Top Rated New Comics">
        <EmptyState title="Ratings are not available yet" body="Comic Book Roundup enrichment runs through scheduled jobs and cached database values." />
      </DashboardSection>

      <DashboardSection title="New Season 1 Shows">
        <Link href="/tv/new-series" className="inline-flex rounded-md bg-accent px-4 py-2 text-sm font-black text-ink">
          Browse new series
        </Link>
      </DashboardSection>

      <DashboardSection title="Seasonal Anime">
        <Link href="/anime/seasonal" className="inline-flex rounded-md bg-cyan px-4 py-2 text-sm font-black text-ink">
          Browse seasonal anime
        </Link>
      </DashboardSection>
    </main>
  );
}
