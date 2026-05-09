"use client";

import { CalendarDays, ExternalLink } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { ComicRatingBadge } from "@/components/media/ComicRatingBadge";
import { FavouriteButton } from "@/components/media/FavouriteButton";
import { TrackingButton } from "@/components/media/TrackingButton";
import { formatDisplayDate } from "@/lib/utils/date";
import type { MediaItem } from "@/types/media";

function detailHref(item: MediaItem) {
  if (item.mediaType === "film") {
    return `/movies/${item.externalId}`;
  }

  if (item.mediaType === "tv") {
    return `/tv/${item.externalId}`;
  }

  if (item.mediaType === "anime") {
    return `/anime/${item.externalId}`;
  }

  return `/comics/${encodeURIComponent(item.externalId)}`;
}

export function MediaCard({ item }: { item: MediaItem }) {
  return (
    <article className="group overflow-hidden rounded-md border border-white/10 bg-white/[0.045] shadow-cover transition duration-300 hover:-translate-y-1 hover:border-accent/60 hover:shadow-glow light:border-black/10 light:bg-white/75">
      <Link href={detailHref(item)} className="cover-ratio relative block overflow-hidden bg-halftone">
        {item.coverImage ? (
          <Image
            src={item.coverImage}
            alt={item.title}
            fill
            sizes="(min-width: 1280px) 16vw, (min-width: 768px) 25vw, 50vw"
            className="object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center px-4 text-center text-sm font-black text-white/45">
            {item.mediaType.toUpperCase()}
          </div>
        )}
        <div className="absolute left-2 top-2 flex flex-wrap gap-2">
          {item.isDebut ? (
            <span className="rounded bg-accent px-2 py-1 text-[0.65rem] font-black uppercase tracking-wide text-ink">
              Debut
            </span>
          ) : null}
          <ComicRatingBadge rating={item.rating} />
        </div>
      </Link>

      <div className="space-y-3 p-3">
        <div className="flex items-start justify-between gap-2">
          <Link href={detailHref(item)} className="line-clamp-2 min-h-10 text-sm font-black leading-5 text-white light:text-ink">
            {item.title}
          </Link>
          <FavouriteButton item={item} />
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs text-white/62 light:text-ink/65">
          {item.releaseDate ? (
            <span className="inline-flex items-center gap-1">
              <CalendarDays size={14} />
              {formatDisplayDate(item.releaseDate)}
            </span>
          ) : null}
          {item.publisherOrStudio ? <span>{item.publisherOrStudio}</span> : null}
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="rounded bg-cyan/14 px-2 py-1 text-xs font-bold text-cyan ring-1 ring-cyan/25 light:bg-cyan/20 light:text-ink">
            {item.mediaType}
          </span>
          <TrackingButton item={item} />
        </div>

        {item.externalSource !== "local" ? (
          <a
            href={
              item.externalSource === "tmdb"
                ? `https://www.themoviedb.org/${item.mediaType === "film" ? "movie" : "tv"}/${item.externalId}`
                : item.externalSource === "anilist"
                  ? `https://anilist.co/anime/${item.externalId}`
                  : "#"
            }
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-xs font-bold text-white/45 transition hover:text-cyan light:text-ink/45"
          >
            <ExternalLink size={13} />
            source
          </a>
        ) : null}
      </div>
    </article>
  );
}
