"use client";

import { useLocalProfile } from "@/lib/profile/LocalProfileProvider";
import { cn } from "@/lib/utils/cn";
import type { TrackedEntity } from "@/types/media";

export function EntityFollowButton({ entity }: { entity: Pick<TrackedEntity, "id" | "entityType" | "name" | "imageUrl"> }) {
  const { followEntity, unfollowEntity, isFollowingEntity } = useLocalProfile();
  const active = isFollowingEntity(entity.id);

  return (
    <button
      type="button"
      onClick={() => (active ? unfollowEntity(entity.id) : followEntity(entity))}
      className={cn(
        "rounded-md px-4 py-2 text-sm font-black transition",
        active ? "bg-accent text-ink" : "border border-white/10 bg-white/[0.06] text-white light:border-black/10 light:text-ink"
      )}
    >
      {active ? "Following" : "Follow"}
    </button>
  );
}
