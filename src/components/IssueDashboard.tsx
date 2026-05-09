"use client";

import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Filter,
  Heart,
  Layers,
  Search,
  Sparkles
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import useSWR from "swr";

import { CoverZoomModal } from "@/components/CoverZoomModal";
import { IssueCard } from "@/components/IssueCard";
import { IssueCardSkeleton } from "@/components/Skeletons";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useLocalProfile } from "@/lib/profile/LocalProfileProvider";
import { cn } from "@/lib/utils/cn";
import { addDays, currentReleaseWeek, formatDisplayDate, weekLabel } from "@/lib/utils/date";
import type { IssueResponse, WeekRecord } from "@/types/comic";

type Mode = "all" | "first";

type IssueDashboardProps = {
  initialWeek: string;
  mode: Mode;
};

type WeeksResponse = {
  weeks: WeekRecord[];
};

async function fetcher<T>(url: string): Promise<T> {
  const response = await fetch(url);
  const body = await response.json();

  if (!response.ok) {
    throw new Error(body.error ?? "Request failed");
  }

  return body;
}

function useDebouncedValue(value: string, delayMs: number) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timeout = window.setTimeout(() => setDebounced(value), delayMs);
    return () => window.clearTimeout(timeout);
  }, [delayMs, value]);

  return debounced;
}

function pathFor(mode: Mode, week: string) {
  return mode === "first" ? `/first/${week}` : `/week/${week}`;
}

function buildIssueUrl(mode: Mode, week: string, publisher: string, search: string) {
  const params = new URLSearchParams({ week });
  if (publisher) {
    params.set("publisher", publisher);
  }
  if (search) {
    params.set("search", search);
  }

  return `${mode === "first" ? "/api/issues/first" : "/api/issues"}?${params.toString()}`;
}

function issueDedupeKey(issue: IssueResponse["issues"][number]) {
  try {
    const url = new URL(issue.issue_url);
    return `${url.origin}${url.pathname}`.toLowerCase();
  } catch {
    return `${issue.release_date}:${issue.publisher}:${issue.series}:${issue.issue_number ?? issue.title}`.toLowerCase();
  }
}

function dedupeIssues(issues: IssueResponse["issues"]) {
  const seen = new Set<string>();
  return issues.filter((issue) => {
    const key = issueDedupeKey(issue);
    if (seen.has(key)) {
      return false;
    }

    seen.add(key);
    return true;
  });
}

export function IssueDashboard({ initialWeek, mode }: IssueDashboardProps) {
  const router = useRouter();
  const [week, setWeek] = useState(initialWeek);
  const [publisher, setPublisher] = useState("");
  const [search, setSearch] = useState("");
  const [hideDuplicates, setHideDuplicates] = useState(true);
  const [zoomIssue, setZoomIssue] = useState<IssueResponse["issues"][number] | null>(null);
  const { profile, toggleFavourite, isFavourite } = useLocalProfile();
  const debouncedSearch = useDebouncedValue(search, 250);

  const issueUrl = buildIssueUrl(mode, week, publisher, debouncedSearch);
  const { data, error, isLoading } = useSWR<IssueResponse>(issueUrl, fetcher, {
    keepPreviousData: true
  });
  const { data: weeksData } = useSWR<WeeksResponse>("/api/weeks", fetcher, {
    shouldRetryOnError: false
  });

  useEffect(() => {
    setWeek(initialWeek);
  }, [initialWeek]);

  useEffect(() => {
    const storedDuplicateFilter = window.localStorage.getItem("fit-hide-duplicates");
    if (storedDuplicateFilter) {
      setHideDuplicates(storedDuplicateFilter === "true");
    }
  }, []);

  function moveTo(nextWeek: string) {
    setWeek(nextWeek);
    router.push(pathFor(mode, nextWeek));
  }

  function toggleFavorite(id: string) {
    const issue = activeIssues.find((item) => item.id === id);
    if (!issue) {
      return;
    }

    toggleFavourite({
      id: issue.id,
      mediaType: "comic",
      title: issue.title
    });
  }

  const weekOptions = useMemo(() => {
    const relativeWeeks = [-21, -14, -7, 0, 7, 14, 21].map((offset) => addDays(week, offset));
    const cachedWeeks = weeksData?.weeks.map((record) => record.week_start) ?? [];
    return Array.from(new Set([...relativeWeeks, ...cachedWeeks])).sort();
  }, [week, weeksData]);

  const activeIssues = data?.issues ?? [];
  const visibleIssues = hideDuplicates ? dedupeIssues(activeIssues) : activeIssues;
  const hiddenDuplicateCount = activeIssues.length - visibleIssues.length;
  const firstIssueCount = visibleIssues.filter((issue) => issue.is_first_issue).length;
  const favoriteCount = visibleIssues.filter((issue) => profile.favourites[issue.id]).length;
  const thisWeek = currentReleaseWeek();
  const title = mode === "first" ? "First Issues" : "New Comics";

  return (
    <main className="min-h-screen pb-16">
      <header className="border-b border-white/10 bg-ink/80 px-4 py-5 backdrop-blur-xl light:border-black/10 light:bg-white/80 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Link href="/" className="inline-flex items-center gap-2 text-sm font-black uppercase tracking-[0.24em] text-accent">
              <Sparkles size={18} />
              Fandom Roundup
            </Link>
            <h1 className="mt-3 text-4xl font-black tracking-normal text-white light:text-ink sm:text-5xl">
              {title}
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-white/65 light:text-ink/65">
              <span className="inline-flex items-center gap-2">
                <CalendarDays size={16} />
                {formatDisplayDate(week)}
              </span>
              <span>{visibleIssues.length} releases</span>
              {hideDuplicates && hiddenDuplicateCount > 0 ? <span>{hiddenDuplicateCount} variants hidden</span> : null}
              <span>{firstIssueCount} first issues</span>
              <span className="inline-flex items-center gap-1">
                <Heart size={15} />
                {favoriteCount}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href={pathFor("all", week)}
              className={cn(
                "rounded-md px-4 py-2 text-sm font-bold transition",
                mode === "all"
                  ? "bg-accent text-ink"
                  : "border border-white/10 bg-white/[0.05] text-white hover:border-accent/60 light:border-black/10 light:text-ink"
              )}
            >
              All
            </Link>
            <Link
              href={pathFor("first", week)}
              className={cn(
                "rounded-md px-4 py-2 text-sm font-bold transition",
                mode === "first"
                  ? "bg-accent text-ink"
                  : "border border-white/10 bg-white/[0.05] text-white hover:border-accent/60 light:border-black/10 light:text-ink"
              )}
            >
              First Issues
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <nav className="sticky top-0 z-30 border-b border-white/10 bg-ink/88 px-4 py-3 backdrop-blur-xl light:border-black/10 light:bg-white/88 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              title="Previous week"
              onClick={() => moveTo(addDays(week, -7))}
              className="inline-flex size-10 shrink-0 items-center justify-center rounded-md border border-white/10 bg-white/[0.05] text-white transition hover:border-accent/60 hover:text-accent light:border-black/10 light:text-ink"
            >
              <ChevronLeft size={18} />
            </button>

            {weekOptions.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => moveTo(option)}
                className={cn(
                  "shrink-0 rounded-md px-3 py-2 text-sm font-bold transition",
                  option === week
                    ? "bg-accent text-ink"
                    : "border border-white/10 bg-white/[0.05] text-white/75 hover:border-accent/60 hover:text-white light:border-black/10 light:text-ink/75"
                )}
              >
                {weekLabel(option)}
              </button>
            ))}

            <button
              type="button"
              title="Next week"
              onClick={() => moveTo(addDays(week, 7))}
              className="inline-flex size-10 shrink-0 items-center justify-center rounded-md border border-white/10 bg-white/[0.05] text-white transition hover:border-accent/60 hover:text-accent light:border-black/10 light:text-ink"
            >
              <ChevronRight size={18} />
            </button>

            <button
              type="button"
              onClick={() => moveTo(thisWeek)}
              className="shrink-0 rounded-md bg-cyan px-3 py-2 text-sm font-black text-ink transition hover:bg-white"
            >
              This Week
            </button>
          </div>

          <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_220px] xl:w-[680px] xl:grid-cols-[minmax(0,1fr)_220px_140px]">
            <label className="relative block">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/45 light:text-ink/45" size={17} />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search"
                className="h-10 w-full rounded-md border border-white/10 bg-white/[0.06] pl-10 pr-3 text-sm text-white outline-none transition placeholder:text-white/40 focus:border-accent/70 light:border-black/10 light:bg-white light:text-ink light:placeholder:text-ink/40"
              />
            </label>

            <label className="relative block">
              <Filter className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/45 light:text-ink/45" size={17} />
              <select
                value={publisher}
                onChange={(event) => setPublisher(event.target.value)}
                className="h-10 w-full appearance-none rounded-md border border-white/10 bg-white/[0.06] pl-10 pr-3 text-sm font-bold text-white outline-none transition focus:border-accent/70 light:border-black/10 light:bg-white light:text-ink"
              >
                <option value="">All publishers</option>
                {(data?.publishers ?? []).map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              title={hideDuplicates ? "Show cover variants" : "Hide duplicate cover variants"}
              onClick={() => {
                setHideDuplicates((current) => {
                  const next = !current;
                  window.localStorage.setItem("fit-hide-duplicates", String(next));
                  return next;
                });
              }}
              className={cn(
                "inline-flex h-10 items-center justify-center gap-2 rounded-md border px-3 text-sm font-black transition",
                hideDuplicates
                  ? "border-accent/60 bg-accent text-ink"
                  : "border-white/10 bg-white/[0.06] text-white hover:border-accent/60 light:border-black/10 light:text-ink"
              )}
            >
              <Layers size={17} />
              {hideDuplicates ? "Hidden" : "Variants"}
            </button>
          </div>
        </div>
      </nav>

      <section className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        {error ? (
          <div className="rounded-md border border-punch/40 bg-punch/10 p-5 text-sm text-white light:text-ink">
            {error.message}
          </div>
        ) : null}

        {isLoading && !data ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {Array.from({ length: 18 }).map((_, index) => (
              <IssueCardSkeleton key={index} />
            ))}
          </div>
        ) : null}

        {!isLoading && !error && visibleIssues.length === 0 ? (
          <div className="rounded-md border border-white/10 bg-white/[0.04] p-8 text-center light:border-black/10 light:bg-white/80">
            <p className="text-lg font-black text-white light:text-ink">No releases found</p>
            <p className="mt-2 text-sm text-white/60 light:text-ink/60">
              {data?.cached === false ? "Run the weekly sync to cache this date." : "Try another week or filter."}
            </p>
          </div>
        ) : null}

        {visibleIssues.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {visibleIssues.map((issue) => (
              <IssueCard
                key={issue.id}
                issue={issue}
                favorite={isFavourite(issue.id)}
                onFavorite={toggleFavorite}
                onZoom={setZoomIssue}
              />
            ))}
          </div>
        ) : null}
      </section>

      <CoverZoomModal
        imageUrl={zoomIssue?.cover_url ?? null}
        title={zoomIssue?.title ?? ""}
        onClose={() => setZoomIssue(null)}
      />
    </main>
  );
}
