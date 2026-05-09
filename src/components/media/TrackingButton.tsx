"use client";

import { useLocalProfile } from "@/lib/profile/LocalProfileProvider";
import type { MediaItem, UserTrackingStatus } from "@/types/media";

const STATUS_OPTIONS: UserTrackingStatus[] = ["interested", "planned", "watching", "reading", "completed", "paused", "dropped"];

export function TrackingButton({ item }: { item: Pick<MediaItem, "id" | "mediaType" | "title"> }) {
  const { profile, setTrackingStatus } = useLocalProfile();
  const status = profile.tracking[item.id]?.status ?? "interested";

  return (
    <select
      value={status}
      onChange={(event) => setTrackingStatus(item, event.target.value as UserTrackingStatus)}
      className="h-9 rounded-md border border-white/10 bg-black/55 px-2 text-xs font-bold text-white outline-none transition hover:border-accent/60 light:border-black/10 light:bg-white light:text-ink"
      title="Tracking status"
    >
      {STATUS_OPTIONS.map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </select>
  );
}
