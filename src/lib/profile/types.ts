import type { MediaType, TrackedEntityType, UserTrackingStatus } from "@/types/media";

export type DashboardPreferences = {
  showComics: boolean;
  showMovies: boolean;
  showTv: boolean;
  showAnime: boolean;
  showRatings: boolean;
};

export type LocalNotification = {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  readAt: string | null;
  mediaId?: string;
  entityId?: string;
};

export type TrackingEntry = {
  mediaId: string;
  mediaType: MediaType;
  title: string;
  status: UserTrackingStatus;
  progress?: number;
  updatedAt: string;
};

export type FollowedEntityEntry = {
  entityId: string;
  entityType: TrackedEntityType;
  name: string;
  imageUrl?: string | null;
  followedAt: string;
};

export type LocalProfile = {
  id: string;
  displayName: string;
  avatarColor: string;
  createdAt: string;
  preferences: DashboardPreferences;
  favourites: Record<string, true>;
  tracking: Record<string, TrackingEntry>;
  followedEntities: Record<string, FollowedEntityEntry>;
  watchlists: Record<string, string[]>;
  notifications: LocalNotification[];
  hiddenItems: Record<string, true>;
  filterPreferences: Record<string, unknown>;
};

export type StoredProfileEnvelope = {
  version: number;
  profile: LocalProfile;
};

export type ProfileStoreAdapter = {
  load(): Promise<StoredProfileEnvelope | null>;
  save(envelope: StoredProfileEnvelope): Promise<void>;
  clear(): Promise<void>;
};

export type TrackingStoreAdapter = {
  setTracking(entry: TrackingEntry): Promise<void>;
  removeTracking(mediaId: string): Promise<void>;
};

export type NotificationStoreAdapter = {
  addNotification(notification: LocalNotification): Promise<void>;
  clearNotifications(): Promise<void>;
};
