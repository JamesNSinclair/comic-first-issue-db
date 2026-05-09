import { MediaCard } from "@/components/media/MediaCard";
import type { MediaItem } from "@/types/media";

export function MediaCarousel({ title, items }: { title: string; items: MediaItem[] }) {
  if (items.length === 0) {
    return null;
  }

  return (
    <section>
      <h2 className="mb-3 text-xl font-black text-white light:text-ink">{title}</h2>
      <div className="flex gap-4 overflow-x-auto pb-2">
        {items.map((item) => (
          <div key={item.id} className="w-44 shrink-0">
            <MediaCard item={item} />
          </div>
        ))}
      </div>
    </section>
  );
}
