import { logger } from "@/lib/logger";
import type { MediaItem, MediaSourceAdapter } from "@/types/media";

const ANILIST_API_URL = process.env.ANILIST_API_URL ?? "https://graphql.anilist.co";

type AniListMedia = {
  id: number;
  title: {
    romaji?: string;
    english?: string;
    native?: string;
  };
  description?: string | null;
  coverImage?: {
    extraLarge?: string;
    large?: string;
  };
  bannerImage?: string | null;
  startDate?: {
    year?: number;
    month?: number;
    day?: number;
  };
  season?: string;
  seasonYear?: number;
  status?: string;
  genres?: string[];
  studios?: {
    nodes?: Array<{ name: string }>;
  };
  averageScore?: number | null;
  popularity?: number | null;
};

function cleanHtml(value?: string | null) {
  return value?.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim() ?? null;
}

function dateFromParts(date?: AniListMedia["startDate"]) {
  if (!date?.year || !date.month || !date.day) {
    return date?.year ? `${date.year}-01-01` : null;
  }

  return `${date.year}-${String(date.month).padStart(2, "0")}-${String(date.day).padStart(2, "0")}`;
}

function normalizeAniListItem(item: AniListMedia): MediaItem {
  const releaseDate = dateFromParts(item.startDate);

  return {
    id: `anilist:anime:${item.id}`,
    mediaType: "anime",
    externalSource: "anilist",
    externalId: String(item.id),
    title: item.title.english ?? item.title.romaji ?? item.title.native ?? "Untitled",
    originalTitle: item.title.romaji ?? item.title.native ?? null,
    description: cleanHtml(item.description),
    coverImage: item.coverImage?.extraLarge ?? item.coverImage?.large ?? null,
    bannerImage: item.bannerImage ?? null,
    releaseDate,
    releaseYear: item.seasonYear ?? item.startDate?.year ?? null,
    status: item.status ?? null,
    publisherOrStudio: item.studios?.nodes?.[0]?.name ?? null,
    genres: item.genres ?? [],
    isDebut: true,
    metadata: {
      season: item.season,
      averageScore: item.averageScore,
      popularity: item.popularity
    }
  };
}

async function anilistFetch<T>(query: string, variables: Record<string, unknown>) {
  try {
    const response = await fetch(ANILIST_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      body: JSON.stringify({ query, variables }),
      next: { revalidate: 60 * 60 }
    });

    if (!response.ok) {
      throw new Error(`AniList request failed with ${response.status}`);
    }

    return (await response.json()) as T;
  } catch (error) {
    logger.error("anilist_request_failed", {
      error: error instanceof Error ? error.message : "unknown_error"
    });
    return null;
  }
}

const LIST_QUERY = `
  query AnimeList($page: Int, $season: MediaSeason, $seasonYear: Int, $sort: [MediaSort], $status: MediaStatus, $search: String) {
    Page(page: $page, perPage: 24) {
      media(type: ANIME, season: $season, seasonYear: $seasonYear, sort: $sort, status: $status, search: $search) {
        id
        title { romaji english native }
        description
        coverImage { extraLarge large }
        bannerImage
        startDate { year month day }
        season
        seasonYear
        status
        genres
        averageScore
        popularity
        studios(isMain: true) { nodes { name } }
      }
    }
  }
`;

const DETAIL_QUERY = `
  query AnimeDetail($id: Int) {
    Media(id: $id, type: ANIME) {
      id
      title { romaji english native }
      description
      coverImage { extraLarge large }
      bannerImage
      startDate { year month day }
      season
      seasonYear
      status
      genres
      averageScore
      popularity
      studios(isMain: true) { nodes { name } }
    }
  }
`;

function currentSeason() {
  const month = new Date().getUTCMonth() + 1;
  if (month <= 3) return "WINTER";
  if (month <= 6) return "SPRING";
  if (month <= 9) return "SUMMER";
  return "FALL";
}

export function createAniListAdapter(): MediaSourceAdapter {
  return {
    source: "anilist",
    async list(category, options = {}) {
      const variables: Record<string, unknown> = {
        page: options.page ?? 1,
        sort: category === "trending" ? ["TRENDING_DESC", "POPULARITY_DESC"] : ["POPULARITY_DESC"]
      };

      if (category === "seasonal" || category === "new-series") {
        variables.season = currentSeason();
        variables.seasonYear = new Date().getUTCFullYear();
      }

      if (category === "upcoming") {
        variables.status = "NOT_YET_RELEASED";
      }

      const data = await anilistFetch<{ data: { Page: { media: AniListMedia[] } } }>(LIST_QUERY, variables);
      return (data?.data.Page.media ?? []).map(normalizeAniListItem);
    },
    async detail(id) {
      const data = await anilistFetch<{ data: { Media: AniListMedia | null } }>(DETAIL_QUERY, {
        id: Number(id)
      });
      return data?.data.Media ? normalizeAniListItem(data.data.Media) : null;
    },
    async search(query) {
      const data = await anilistFetch<{ data: { Page: { media: AniListMedia[] } } }>(LIST_QUERY, {
        page: 1,
        search: query,
        sort: ["SEARCH_MATCH"]
      });

      return (data?.data.Page.media ?? []).map(normalizeAniListItem);
    }
  };
}
