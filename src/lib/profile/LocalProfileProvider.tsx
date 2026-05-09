"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

import { createDefaultProfile, createProfileEnvelope, LocalStorageAdapter } from "@/lib/profile/storage";
import type {
  DashboardPreferences,
  FollowedEntityEntry,
  LocalNotification,
  LocalProfile,
  TrackingEntry
} from "@/lib/profile/types";
import type { MediaItem, TrackedEntity, UserTrackingStatus } from "@/types/media";

type LocalProfileContextValue = {
  profile: LocalProfile;
  ready: boolean;
  updateDisplayName: (displayName: string) => void;
  updatePreferences: (preferences: Partial<DashboardPreferences>) => void;
  toggleFavourite: (item: Pick<MediaItem, "id" | "mediaType" | "title">) => void;
  isFavourite: (id: string) => boolean;
  setTrackingStatus: (item: Pick<MediaItem, "id" | "mediaType" | "title">, status: UserTrackingStatus) => void;
  removeTracking: (id: string) => void;
  followEntity: (entity: Pick<TrackedEntity, "id" | "entityType" | "name" | "imageUrl">) => void;
  unfollowEntity: (id: string) => void;
  isFollowingEntity: (id: string) => boolean;
  addNotification: (notification: Omit<LocalNotification, "id" | "createdAt" | "readAt">) => void;
  markNotificationsRead: () => void;
  clearNotifications: () => void;
  exportProfile: () => string;
  importProfile: (json: string) => boolean;
  resetProfile: () => void;
};

const LocalProfileContext = createContext<LocalProfileContextValue | null>(null);

function randomId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `local_${Math.random().toString(36).slice(2)}_${Date.now()}`;
}

export function LocalProfileProvider({ children }: { children: React.ReactNode }) {
  const adapter = useMemo(() => new LocalStorageAdapter(), []);
  const [ready, setReady] = useState(false);
  const [profile, setProfile] = useState<LocalProfile>(() => createDefaultProfile());

  useEffect(() => {
    let cancelled = false;

    async function loadProfile() {
      const stored = await adapter.load();
      const envelope = stored ?? createProfileEnvelope();
      if (!stored) {
        await adapter.save(envelope);
      }

      if (!cancelled) {
        setProfile(envelope.profile);
        setReady(true);
      }
    }

    void loadProfile();
    return () => {
      cancelled = true;
    };
  }, [adapter]);

  function commit(updater: (profile: LocalProfile) => LocalProfile) {
    setProfile((current) => {
      const next = updater(current);
      void adapter.save(createProfileEnvelope(next));
      return next;
    });
  }

  const value: LocalProfileContextValue = {
    profile,
    ready,
    updateDisplayName: (displayName) =>
      commit((current) => ({
        ...current,
        displayName: displayName.trim() || "Local Fan"
      })),
    updatePreferences: (preferences) =>
      commit((current) => ({
        ...current,
        preferences: {
          ...current.preferences,
          ...preferences
        }
      })),
    toggleFavourite: (item) =>
      commit((current) => {
        const favourites = { ...current.favourites };
        if (favourites[item.id]) {
          delete favourites[item.id];
        } else {
          favourites[item.id] = true;
        }

        return { ...current, favourites };
      }),
    isFavourite: (id) => Boolean(profile.favourites[id]),
    setTrackingStatus: (item, status) =>
      commit((current) => {
        const now = new Date().toISOString();
        return {
          ...current,
          tracking: {
            ...current.tracking,
            [item.id]: {
              mediaId: item.id,
              mediaType: item.mediaType,
              title: item.title,
              status,
              updatedAt: now
            } satisfies TrackingEntry
          },
          notifications: [
            {
              id: randomId(),
              title: "Tracking updated",
              body: `${item.title} is now marked ${status}.`,
              createdAt: now,
              readAt: null,
              mediaId: item.id
            },
            ...current.notifications
          ].slice(0, 100)
        };
      }),
    removeTracking: (id) =>
      commit((current) => {
        const tracking = { ...current.tracking };
        delete tracking[id];
        return { ...current, tracking };
      }),
    followEntity: (entity) =>
      commit((current) => ({
        ...current,
        followedEntities: {
          ...current.followedEntities,
          [entity.id]: {
            entityId: entity.id,
            entityType: entity.entityType,
            name: entity.name,
            imageUrl: entity.imageUrl,
            followedAt: new Date().toISOString()
          } satisfies FollowedEntityEntry
        }
      })),
    unfollowEntity: (id) =>
      commit((current) => {
        const followedEntities = { ...current.followedEntities };
        delete followedEntities[id];
        return { ...current, followedEntities };
      }),
    isFollowingEntity: (id) => Boolean(profile.followedEntities[id]),
    addNotification: (notification) =>
      commit((current) => ({
        ...current,
        notifications: [
          {
            ...notification,
            id: randomId(),
            createdAt: new Date().toISOString(),
            readAt: null
          },
          ...current.notifications
        ].slice(0, 100)
      })),
    markNotificationsRead: () =>
      commit((current) => ({
        ...current,
        notifications: current.notifications.map((notification) => ({
          ...notification,
          readAt: notification.readAt ?? new Date().toISOString()
        }))
      })),
    clearNotifications: () =>
      commit((current) => ({
        ...current,
        notifications: []
      })),
    exportProfile: () => JSON.stringify(createProfileEnvelope(profile), null, 2),
    importProfile: (json) => {
      try {
        const parsed = JSON.parse(json) as { profile?: LocalProfile };
        if (!parsed.profile?.id) {
          return false;
        }

        commit(() => parsed.profile as LocalProfile);
        return true;
      } catch {
        return false;
      }
    },
    resetProfile: () => {
      const next = createDefaultProfile();
      void adapter.save(createProfileEnvelope(next));
      setProfile(next);
    }
  };

  return <LocalProfileContext.Provider value={value}>{children}</LocalProfileContext.Provider>;
}

export function useLocalProfile() {
  const context = useContext(LocalProfileContext);
  if (!context) {
    throw new Error("useLocalProfile must be used inside LocalProfileProvider");
  }

  return context;
}
