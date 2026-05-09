"use client";

import { Star } from "lucide-react";

import { useLocalProfile } from "@/lib/profile/LocalProfileProvider";
import { cn } from "@/lib/utils/cn";
import type { MediaItem } from "@/types/media";

export function FavouriteButton({ item }: { item: Pick<MediaItem, "id" | "mediaType" | "title"> }) {
  const { isFavourite, toggleFavourite } = useLocalProfile();
  const active = isFavourite(item.id);

  return (
    <button
      type="button"
      title={active ? "Remove favourite" : "Add favourite"}
      onClick={() => toggleFavourite(item)}
      className={cn(
        "inline-flex size-9 items-center justify-center rounded-md border transition",
        active
          ? "border-accent bg-accent text-ink"
          : "border-white/10 bg-black/50 text-white hover:text-accent light:border-black/10"
      )}
    >
      <Star size={16} fill={active ? "currentColor" : "none"} />
    </button>
  );
}
