import { EmptyState } from "@/components/media/EmptyState";
import { MediaCard } from "@/components/media/MediaCard";
import type { MediaItem } from "@/types/media";

export function MediaGrid({ items, emptyTitle, emptyBody }: { items: MediaItem[]; emptyTitle: string; emptyBody: string }) {
  if (items.length === 0) {
    return <EmptyState title={emptyTitle} body={emptyBody} />;
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
      {items.map((item) => (
        <MediaCard key={item.id} item={item} />
      ))}
    </div>
  );
}
