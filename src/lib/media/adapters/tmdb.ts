import { logger } from "@/lib/logger";
import type { MediaItem, MediaSourceAdapter } from "@/types/media";

const TMDB_BASE_URL = "https://api.themoviedb.org/3";
const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p/w780";
const TMDB_BACKDROP_BASE = "https://image.tmdb.org/t/p/w1280";

type TmdbMovie = {
  id: number;
  title?: string;
  name?: string;
  original_title?: string;
  overview?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  release_date?: string;
  first_air_date?: string;
  genre_ids?: number[];
  vote_average?: number;
  vote_count?: number;
  media_type?: string;
  production_companies?: Array<{ name: string }>;
  networks?: Array<{ name: string }>;
  status?: string;
};

function imageUrl(path?: string | null, backdrop = false) {
  if (!path) {
    return null;
  }

  return `${backdrop ? TMDB_BACKDROP_BASE : TMDB_IMAGE_BASE}${path}`;
}

function tmdbHeaders(): Record<string, string> {
  const token = process.env.TMDB_READ_ACCESS_TOKEN;
  return token
    ? {
        Authorization: `Bearer ${token}`,
        Accept: "application/json"
      }
    : {
        Accept: "application/json"
      };
}

function withApiKey(url: URL) {
  if (!process.env.TMDB_READ_ACCESS_TOKEN && process.env.TMDB_API_KEY) {
    url.searchParams.set("api_key", process.env.TMDB_API_KEY);
  }
}

export function hasTmdbCredentials() {
  return Boolean(process.env.TMDB_READ_ACCESS_TOKEN || process.env.TMDB_API_KEY);
}

async function tmdbFetch<T>(path: string, params: Record<string, string | number | boolean | undefined> = {}) {
  if (!hasTmdbCredentials()) {
    return null;
  }

  const url = new URL(`${TMDB_BASE_URL}${path}`);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined) {
      url.searchParams.set(key, String(value));
    }
  });
  withApiKey(url);

  try {
    const response = await fetch(url, {
      headers: tmdbHeaders(),
      next: { revalidate: 60 * 60 }
    });

    if (!response.ok) {
      throw new Error(`TMDB request failed with ${response.status}`);
    }

    return (await response.json()) as T;
  } catch (error) {
    logger.error("tmdb_request_failed", {
      path,
      error: error instanceof Error ? error.message : "unknown_error"
    });
    return null;
  }
}

function normalizeTmdbItem(item: TmdbMovie, mediaType: "film" | "tv"): MediaItem {
  const title = item.title ?? item.name ?? "Untitled";
  const releaseDate = item.release_date ?? item.first_air_date ?? null;

  return {
    id: `tmdb:${mediaType}:${item.id}`,
    mediaType,
    externalSource: "tmdb",
    externalId: String(item.id),
    title,
    originalTitle: item.original_title ?? null,
    description: item.overview ?? null,
    coverImage: imageUrl(item.poster_path),
    bannerImage: imageUrl(item.backdrop_path, true),
    releaseDate,
    releaseYear: releaseDate ? Number(releaseDate.slice(0, 4)) : null,
    status: item.status ?? null,
    publisherOrStudio: item.production_companies?.[0]?.name ?? item.networks?.[0]?.name ?? null,
    genres: [],
    isDebut: mediaType === "tv" ? true : false,
    metadata: {
      voteAverage: item.vote_average,
      voteCount: item.vote_count
    }
  };
}

function moviePath(category: string) {
  if (category === "now-playing") {
    return "/movie/now_playing";
  }
  if (category === "trending") {
    return "/trending/movie/week";
  }
  if (category === "popular") {
    return "/movie/popular";
  }

  return "/movie/upcoming";
}

function tvPath(category: string) {
  if (category === "airing-today") {
    return "/tv/airing_today";
  }
  if (category === "on-the-air") {
    return "/tv/on_the_air";
  }
  if (category === "trending") {
    return "/trending/tv/week";
  }
  if (category === "new-series" || category === "upcoming") {
    return "/discover/tv";
  }

  return "/tv/popular";
}

export function createTmdbAdapter(mediaType: "film" | "tv"): MediaSourceAdapter {
  return {
    source: "tmdb",
    async list(category, options = {}) {
      const today = new Date().toISOString().slice(0, 10);
      const params =
        mediaType === "tv" && (category === "new-series" || category === "upcoming")
          ? {
              "first_air_date.gte": today,
              sort_by: "popularity.desc",
              page: options.page ?? 1
            }
          : { page: options.page ?? 1 };
      const data = await tmdbFetch<{ results: TmdbMovie[] }>(
        mediaType === "film" ? moviePath(category) : tvPath(category),
        params
      );

      return (data?.results ?? []).map((item) => normalizeTmdbItem(item, mediaType));
    },
    async detail(id) {
      const data = await tmdbFetch<TmdbMovie>(
        mediaType === "film" ? `/movie/${id}` : `/tv/${id}`,
        { append_to_response: "credits,videos" }
      );

      return data ? normalizeTmdbItem(data, mediaType) : null;
    },
    async search(query) {
      const data = await tmdbFetch<{ results: TmdbMovie[] }>("/search/multi", { query, page: 1 });
      return (data?.results ?? [])
        .filter((item) => item.media_type === "movie" || item.media_type === "tv")
        .map((item) => normalizeTmdbItem(item, item.media_type === "movie" ? "film" : "tv"));
    }
  };
}
