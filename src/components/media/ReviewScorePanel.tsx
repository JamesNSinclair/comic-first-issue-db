import type { ComicRating } from "@/types/media";

export function ReviewScorePanel({ rating }: { rating?: ComicRating | null }) {
  if (!rating) {
    return <p className="text-sm text-white/60 light:text-ink/60">Ratings are not available yet.</p>;
  }

  return (
    <section className="rounded-md border border-white/10 bg-white/[0.04] p-4 light:border-black/10 light:bg-white/80">
      <h2 className="text-lg font-black text-white light:text-ink">Reviews</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-white/45 light:text-ink/45">Critic Score</p>
          <p className="mt-1 text-3xl font-black text-accent">{rating.criticRating?.toFixed(1) ?? "N/A"}</p>
          <p className="text-xs text-white/55 light:text-ink/55">{rating.criticReviewCount ?? 0} critic reviews</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-white/45 light:text-ink/45">User Score</p>
          <p className="mt-1 text-3xl font-black text-cyan">{rating.userRating?.toFixed(1) ?? "N/A"}</p>
          <p className="text-xs text-white/55 light:text-ink/55">{rating.userReviewCount ?? 0} user reviews</p>
        </div>
      </div>
      <a href={rating.sourceUrl} target="_blank" rel="noreferrer" className="mt-4 inline-flex text-sm font-bold text-cyan">
        via Comic Book Roundup
      </a>
      {rating.lastCheckedAt ? (
        <p className="mt-2 text-xs text-white/45 light:text-ink/45">Last updated {new Date(rating.lastCheckedAt).toLocaleDateString()}</p>
      ) : null}
    </section>
  );
}
