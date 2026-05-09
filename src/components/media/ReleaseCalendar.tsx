import { formatDisplayDate } from "@/lib/utils/date";
import type { MediaItem } from "@/types/media";

export function ReleaseCalendar({ items }: { items: MediaItem[] }) {
  const dated = items.filter((item) => item.releaseDate).slice(0, 12);

  return (
    <div className="grid gap-2">
      {dated.map((item) => (
        <div
          key={item.id}
          className="flex items-center justify-between rounded-md border border-white/10 bg-white/[0.04] px-3 py-2 text-sm light:border-black/10 light:bg-white/70"
        >
          <span className="font-bold text-white light:text-ink">{item.title}</span>
          <span className="text-white/55 light:text-ink/55">{item.releaseDate ? formatDisplayDate(item.releaseDate) : ""}</span>
        </div>
      ))}
    </div>
  );
}
