import type { ComicRating } from "@/types/media";

export function ComicRatingBadge({ rating }: { rating?: ComicRating | null }) {
  if (!rating?.criticRating) {
    return null;
  }

  return (
    <a
      href={rating.sourceUrl}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-1 rounded bg-accent px-2 py-1 text-[0.68rem] font-black text-ink"
    >
      {rating.criticRating.toFixed(1)}
      <span className="font-bold">CBR</span>
    </a>
  );
}
