export type MediaType = "comic" | "film" | "tv" | "anime";

export type TrackedEntityType =
  | "actor"
  | "director"
  | "creator"
  | "studio"
  | "publisher"
  | "network"
  | "production_company"
  | "anime_studio";

export type UserTrackingStatus =
  | "interested"
  | "planned"
  | "watching"
  | "reading"
  | "completed"
  | "dropped"
  | "paused";

export type MediaItem = {
  id: string;
  mediaType: MediaType;
  externalSource: "leagueofcomicgeeks" | "tmdb" | "anilist" | "local";
  externalId: string;
  title: string;
  originalTitle?: string | null;
  description?: string | null;
  coverImage?: string | null;
  bannerImage?: string | null;
  releaseDate?: string | null;
  releaseYear?: number | null;
  status?: string | null;
  publisherOrStudio?: string | null;
  genres: string[];
  isDebut?: boolean;
  metadata?: Record<string, unknown>;
  rating?: ComicRating | null;
};

export type MediaRelease = {
  id: string;
  mediaId: string;
  releaseDate: string;
  releaseWeek?: string | null;
  releaseType: string;
  seasonNumber?: number | null;
  episodeNumber?: number | null;
  issueNumber?: string | null;
  volumeNumber?: string | null;
  runtimeMinutes?: number | null;
  metadata?: Record<string, unknown>;
};

export type TrackedEntity = {
  id: string;
  entityType: TrackedEntityType;
  externalSource: "leagueofcomicgeeks" | "tmdb" | "anilist" | "local";
  externalId: string;
  name: string;
  description?: string | null;
  imageUrl?: string | null;
  metadata?: Record<string, unknown>;
};

export type ComicRating = {
  criticRating: number | null;
  criticReviewCount: number | null;
  userRating: number | null;
  userReviewCount: number | null;
  sourceUrl: string;
  confidenceScore: number;
  lastCheckedAt?: string;
};

export type MediaSourceAdapter = {
  source: "leagueofcomicgeeks" | "tmdb" | "anilist";
  list(category: string, options?: Record<string, string | number | boolean | undefined>): Promise<MediaItem[]>;
  detail?(id: string): Promise<MediaItem | null>;
  search?(query: string): Promise<Array<MediaItem | TrackedEntity>>;
};

export type RatingProviderAdapter = {
  source: "comicbookroundup";
  findComicBookRoundupRating(comic: MediaItem): Promise<ComicRating | null>;
};

export type MediaListResponse = {
  items: MediaItem[];
  source: "tmdb" | "anilist" | "leagueofcomicgeeks" | "local";
  category: string;
  configured: boolean;
};
