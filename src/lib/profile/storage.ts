import type { LocalProfile, StoredProfileEnvelope, ProfileStoreAdapter } from "@/lib/profile/types";

export const PROFILE_STORAGE_VERSION = 1;
const PROFILE_STORAGE_KEY = "fandom-roundup:local-profile";

const AVATAR_COLORS = ["#ffcc33", "#41d9ff", "#ff4d6d", "#8ef2a9", "#b99cff", "#ff9f4a"];

function randomId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `local_${Math.random().toString(36).slice(2)}_${Date.now()}`;
}

export function createDefaultProfile(): LocalProfile {
  const now = new Date().toISOString();
  return {
    id: randomId(),
    displayName: "Local Fan",
    avatarColor: AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)] ?? AVATAR_COLORS[0],
    createdAt: now,
    preferences: {
      showComics: true,
      showMovies: true,
      showTv: true,
      showAnime: true,
      showRatings: true
    },
    favourites: {},
    tracking: {},
    followedEntities: {},
    watchlists: {
      default: []
    },
    notifications: [
      {
        id: randomId(),
        title: "Welcome to Fandom Roundup",
        body: "Your local profile is ready. Favourites, tracking, follows, and settings stay in this browser.",
        createdAt: now,
        readAt: null
      }
    ],
    hiddenItems: {},
    filterPreferences: {}
  };
}

function migrateEnvelope(envelope: StoredProfileEnvelope): StoredProfileEnvelope {
  if (envelope.version === PROFILE_STORAGE_VERSION) {
    return envelope;
  }

  return {
    version: PROFILE_STORAGE_VERSION,
    profile: {
      ...createDefaultProfile(),
      ...envelope.profile,
      preferences: {
        ...createDefaultProfile().preferences,
        ...envelope.profile.preferences
      }
    }
  };
}

export class LocalStorageAdapter implements ProfileStoreAdapter {
  async load() {
    if (typeof window === "undefined") {
      return null;
    }

    const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) {
      return null;
    }

    return migrateEnvelope(JSON.parse(raw) as StoredProfileEnvelope);
  }

  async save(envelope: StoredProfileEnvelope) {
    if (typeof window === "undefined") {
      return;
    }

    window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(envelope));
  }

  async clear() {
    if (typeof window === "undefined") {
      return;
    }

    window.localStorage.removeItem(PROFILE_STORAGE_KEY);
  }
}

export function createProfileEnvelope(profile = createDefaultProfile()): StoredProfileEnvelope {
  return {
    version: PROFILE_STORAGE_VERSION,
    profile
  };
}
