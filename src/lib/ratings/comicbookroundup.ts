import type { RatingProviderAdapter } from "@/types/media";

export const comicBookRoundupProvider: RatingProviderAdapter = {
  source: "comicbookroundup",
  async findComicBookRoundupRating() {
    if (process.env.COMICBOOKROUNDUP_ENABLED !== "true") {
      return null;
    }

    // Provider intentionally does not scrape during page loads. Scheduled jobs can
    // call this adapter after robots/terms checks and save high-confidence matches.
    return null;
  }
};
