# Fandom Roundup Expansion Plan

## Product Direction

Rename and expand the product from “First Issue Tracker” / “New Release Tracker” to **Fandom Roundup**.

Fandom Roundup should track:

- comics
- films
- TV
- anime

The current comics experience remains the first implemented vertical. Future work should move the data model toward a unified media core while keeping comic-specific release and rating metadata queryable.

## Branding Scope

Apply **Fandom Roundup** everywhere user-facing or externally visible:

- app metadata
- navbar
- README
- package name
- page titles
- auth screens
- email templates
- internal branding
- Open Graph metadata

Current repo status:

- `package.json` is renamed to `fandom-roundup`.
- app metadata and Open Graph metadata use `Fandom Roundup`.
- navbar branding uses `Fandom Roundup`.
- README uses `Fandom Roundup`.
- No auth screens or email templates exist yet; when added, they must use `Fandom Roundup`.

## Comic Ratings

After a comic has released, enrich local comic records with review ratings from Comic Book Roundup.

Source fields:

- critic rating
- critic review count
- user rating, when available
- user review count, when available
- Comic Book Roundup page URL

Eligibility:

- The comic has already released.
- The comic exists in the local comics database.
- The service can confidently match by title, issue number, publisher, and release date.
- Ratings are never shown for unreleased comics.

Main interface:

```ts
findComicBookRoundupRating(comic): Promise<ComicRating | null>
```

`ComicRating` includes:

- `criticRating`
- `criticReviewCount`
- `userRating`
- `userReviewCount`
- `sourceUrl`
- `confidenceScore`

## Database Updates

Prefer dedicated nullable columns because ratings will be filtered and sorted.

Add to the comic/media table:

- `comicbookroundup_url text`
- `critic_rating numeric(3,1)`
- `critic_review_count integer`
- `user_rating numeric(3,1)`
- `user_review_count integer`
- `rating_last_checked_at timestamptz`
- `rating_confidence_score numeric(4,3)`

Indexes to add when ratings are queried:

- `critic_rating`
- `user_rating`
- `critic_review_count`
- `rating_last_checked_at`

If the project moves to a unified media table, keep these as dedicated nullable columns for comic records unless ratings become provider-specific enough to justify `metadata_json.comicbookroundup`.

## Comic Book Roundup Service

Create a modular ratings provider layer:

- `RatingProvider`
- `ComicBookRoundupProvider`
- future providers can implement the same interface

The Comic Book Roundup service must:

- search for a released comic
- match by title
- match by issue number
- match by publisher
- match by release date where available
- avoid false positives
- return a confidence score
- only save ratings when confidence is above the configured threshold

Matching confidence should heavily penalize:

- mismatched issue number
- mismatched publisher
- missing release date when candidates are ambiguous
- title matches that only match generic words
- variant-cover pages matching a different issue

Proposed confidence threshold:

- save at `>= 0.85`
- log but do not save `0.65` to `0.84`
- discard below `0.65`

## Scraping And Data Access

Comic Book Roundup may not provide a public API. Before implementing scraping:

- verify `robots.txt`
- verify current site terms
- document the result in the provider implementation
- disable scraping automatically if not permitted

The provider must:

- run server-side only
- rate limit requests
- cache results
- avoid aggressive crawling
- retry safely
- fail gracefully
- log unmatched comics
- never block the main user experience

If scraping is not possible or not permitted, keep the provider interface and add:

- manual admin rating entry
- import job from CSV or trusted source
- future API adapter

## Sync Jobs

Do not scrape ratings during page rendering. Ratings must come from cached database values.

Daily job:

- find comics released in the last 30 days
- check comics missing Comic Book Roundup ratings
- refresh stale ratings older than 7 days
- skip unreleased comics
- log unmatched comics and low-confidence matches

Weekly job:

- refresh ratings for comics released in the last 90 days
- respect provider rate limits
- skip comics where provider access is disabled

Admin refresh:

- explicit admin action for a single comic
- explicit admin batch refresh for a week or publisher
- same confidence and rate-limit rules as scheduled jobs

## API Updates

Issue APIs should read rating values from cached database columns only.

Add query filters:

- `rating=highest`
- `criticAbove=8`
- `userAbove=8`
- `mostReviewed=true`

Add sorting:

- `sort=release_date`
- `sort=critic_rating`
- `sort=user_rating`
- `sort=review_count`

Unreleased comics must return `null` rating fields even if stale or accidental data exists.

## UI Updates

On comic cards and detail pages, show ratings only after release.

Card display:

- critic rating
- user rating, when available
- review count
- “via Comic Book Roundup” link

Rating filters:

- highest rated
- critic rating above 8
- user rating above 8
- most reviewed

Sorting:

- release date
- critic rating
- user rating
- review count

Always link back to Comic Book Roundup when displaying their ratings.

## Comic Detail Page

Add a detail page per comic.

Reviews section:

- Comic Book Roundup critic score
- user score
- review count
- source link
- last updated date

No rating state:

> Ratings are not available yet.

## Reliability Rules

- Do not scrape ratings on every page load.
- Ratings must come from cached database values.
- Enrichment happens through scheduled jobs or explicit admin refresh.
- The ratings provider remains modular so other review sources can be added later.
- Provider failures must not break comic browsing.
- Low-confidence matches must be logged and skipped.

## Implementation Phases

1. Branding and metadata rename to Fandom Roundup.
2. Database migration for rating columns and indexes.
3. Provider interface and Comic Book Roundup adapter skeleton.
4. Robots/terms gate and provider enablement flag.
5. Matching engine with confidence scoring and tests.
6. Daily and weekly rating enrichment jobs.
7. Cached rating fields in APIs.
8. Rating filters, sorting, and card display.
9. Comic detail page with reviews section.
10. Unified media model for films, TV, and anime.
