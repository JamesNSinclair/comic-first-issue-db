"use client";

import { useLocalProfile } from "@/lib/profile/LocalProfileProvider";

export function ProfileSummary() {
  const { profile } = useLocalProfile();
  const trackingCount = Object.keys(profile.tracking).length;

  return (
    <span className="inline-flex items-center gap-2">
      <span
        className="inline-block size-3 rounded-full"
        style={{
          backgroundColor: profile.avatarColor
        }}
      />
      {profile.displayName} · {trackingCount} tracked
    </span>
  );
}
