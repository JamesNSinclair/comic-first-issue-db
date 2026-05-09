"use client";

import { ExternalLink, Flame, Info, KeyRound, LoaderCircle, Star, X, ZoomIn } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import useSWR from "swr";

import { cn } from "@/lib/utils/cn";
import { formatDisplayDate } from "@/lib/utils/date";
import type { IssueResponse } from "@/types/comic";

type Issue = IssueResponse["issues"][number];

type IssueCardProps = {
  issue: Issue;
  favorite: boolean;
  onFavorite: (id: string) => void;
  onZoom: (issue: Issue) => void;
};

type DescriptionResponse = {
  description: string | null;
};

async function fetcher<T>(url: string): Promise<T> {
  const response = await fetch(url);
  const body = await response.json();

  if (!response.ok) {
    throw new Error(body.error ?? "Request failed");
  }

  return body;
}

export function IssueCard({ issue, favorite, onFavorite, onZoom }: IssueCardProps) {
  const [descriptionOpen, setDescriptionOpen] = useState(false);
  const descriptionUrl = descriptionOpen
    ? `/api/issues/description?url=${encodeURIComponent(issue.issue_url)}`
    : null;
  const {
    data: descriptionData,
    error: descriptionError,
    isLoading: descriptionLoading
  } = useSWR<DescriptionResponse>(descriptionUrl, fetcher, {
    shouldRetryOnError: false,
    revalidateOnFocus: false
  });

  return (
    <article
      className={cn(
        "group relative overflow-hidden rounded-md border bg-white/[0.045] shadow-cover transition duration-300 hover:-translate-y-1 hover:border-accent/60 hover:shadow-glow light:bg-white/75",
        issue.is_first_issue ? "border-accent/50" : "border-white/10 light:border-black/10"
      )}
    >
      <div className="cover-ratio relative overflow-hidden bg-halftone">
        {issue.cover_url ? (
          <Image
            src={issue.cover_url}
            alt={issue.title}
            fill
            sizes="(min-width: 1280px) 16vw, (min-width: 768px) 25vw, 50vw"
            className="object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center px-4 text-center text-sm font-bold text-white/45">
            No Cover
          </div>
        )}

        <div className="absolute left-2 top-2 flex flex-wrap gap-2">
          {issue.is_first_issue ? (
            <span className="rounded bg-accent px-2 py-1 text-[0.65rem] font-black uppercase tracking-wide text-ink">
              First Issue
            </span>
          ) : null}
          {issue.spec_heat ? (
            <span
              title="Spec heat"
              className="inline-flex size-7 items-center justify-center rounded bg-punch text-white"
            >
              <Flame size={14} />
            </span>
          ) : null}
          {issue.key_issue ? (
            <span
              title="Key issue"
              className="inline-flex size-7 items-center justify-center rounded bg-cyan text-ink"
            >
              <KeyRound size={14} />
            </span>
          ) : null}
        </div>

        <div className="absolute bottom-2 right-2 flex gap-2 opacity-0 transition group-hover:opacity-100">
          <button
            type="button"
            title="Show synopsis"
            onClick={() => setDescriptionOpen(true)}
            className="inline-flex size-9 items-center justify-center rounded-md bg-black/70 text-white backdrop-blur transition hover:bg-cyan hover:text-ink"
          >
            <Info size={17} />
          </button>
          <button
            type="button"
            title="Zoom cover"
            onClick={() => onZoom(issue)}
            className="inline-flex size-9 items-center justify-center rounded-md bg-black/70 text-white backdrop-blur transition hover:bg-accent hover:text-ink"
          >
            <ZoomIn size={17} />
          </button>
          <a
            href={issue.issue_url}
            target="_blank"
            rel="noreferrer"
            title="Open League page"
            className="inline-flex size-9 items-center justify-center rounded-md bg-black/70 text-white backdrop-blur transition hover:bg-accent hover:text-ink"
          >
            <ExternalLink size={17} />
          </a>
        </div>
      </div>

      <div className="space-y-3 p-3">
        <div className="flex items-start justify-between gap-3">
          <h2 className="line-clamp-2 min-h-10 text-sm font-black leading-5 text-white light:text-ink">
            {issue.title}
          </h2>
          <button
            type="button"
            title={favorite ? "Remove favorite" : "Add favorite"}
            onClick={() => onFavorite(issue.id)}
            className={cn(
              "inline-flex size-8 shrink-0 items-center justify-center rounded-md border transition",
              favorite
                ? "border-accent bg-accent text-ink"
                : "border-white/10 bg-white/[0.04] text-white/70 hover:text-accent light:border-black/10 light:text-ink"
            )}
          >
            <Star size={16} fill={favorite ? "currentColor" : "none"} />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs text-white/62 light:text-ink/65">
          <span className="rounded bg-white/10 px-2 py-1 font-bold light:bg-black/5">
            #{issue.issue_number ?? "1"}
          </span>
          <span>{formatDisplayDate(issue.release_date)}</span>
        </div>

        <span className="inline-flex rounded bg-cyan/14 px-2 py-1 text-xs font-bold text-cyan ring-1 ring-cyan/25 light:bg-cyan/20 light:text-ink">
          {issue.publisher}
        </span>
      </div>

      <div
        className={cn(
          "absolute inset-x-2 bottom-2 z-20 rounded-md border border-white/10 bg-ink/94 p-3 text-white shadow-cover backdrop-blur-xl transition duration-300 light:border-black/10 light:bg-white/95 light:text-ink",
          descriptionOpen ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"
        )}
      >
        <div className="flex items-start justify-between gap-3">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-accent">Synopsis</p>
          <button
            type="button"
            title="Hide synopsis"
            onClick={() => setDescriptionOpen(false)}
            className="inline-flex size-7 shrink-0 items-center justify-center rounded bg-white/10 transition hover:bg-accent hover:text-ink light:bg-black/5"
          >
            <X size={15} />
          </button>
        </div>

        <div className="mt-2 max-h-32 overflow-y-auto pr-1 text-xs leading-5 text-white/78 light:text-ink/72">
          {descriptionLoading ? (
            <span className="inline-flex items-center gap-2">
              <LoaderCircle className="animate-spin" size={14} />
              Loading synopsis
            </span>
          ) : null}
          {!descriptionLoading && descriptionError ? "Synopsis unavailable." : null}
          {!descriptionLoading && !descriptionError
            ? descriptionData?.description ?? "No synopsis found for this issue."
            : null}
        </div>
      </div>
    </article>
  );
}
