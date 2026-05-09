# Fandom Roundup

Full-stack Next.js 15 app for tracking fandom releases. The current build focuses on weekly comic releases from League of Comic Geeks, first issues, one-shots, relaunches, likely new-volume launches, cover variants, and on-demand comic synopses.

See `docs/EXPANSION_PLAN.md` for the roadmap covering comics, films, TV, anime, and Comic Book Roundup ratings for released comics.

Fandom Roundup is local-first today: favourites, tracking statuses, follows, watchlists, dashboard preferences, hidden items, and notifications are stored in the browser with no signup.

## Stack

- Next.js 15 App Router
- TypeScript strict mode
- TailwindCSS
- Supabase PostgreSQL
- Cheerio server-side scraper
- SWR client loading
- Zod request/env validation

## Setup

Use Node.js 20.18.1 or newer.

1. Install dependencies:

```bash
npm install
```

2. Create a Supabase project and run the SQL in `supabase/schema.sql`.

3. Copy `.env.example` to `.env.local` and fill in:

```bash
SUPABASE_URL=...
SUPABASE_SERVICE_ROLE_KEY=...
TMDB_API_KEY=...
TMDB_READ_ACCESS_TOKEN=...
CRON_SECRET=...
```

4. Start the app:

```bash
npm run dev
```

5. Cache data for the current and next release weeks:

```bash
npm run sync
```

To sync a specific release week:

```bash
npm run sync 2026-05-06
```

## API

- `GET /api/issues?week=YYYY-MM-DD`
- `GET /api/issues/first?week=YYYY-MM-DD`
- `GET /api/weeks`
- `GET /api/cron/sync`
- `GET /api/media/movies?category=upcoming`
- `GET /api/media/tv?category=on-the-air`
- `GET /api/media/anime?category=seasonal`
- `GET /api/media/search?q=batman`
- `GET /api/sync/tmdb`
- `GET /api/sync/anilist`
- `GET /api/ratings/comicbookroundup/sync`
- `POST /api/ratings/comicbookroundup/import`

The issues endpoints also accept `publisher` and `search` query parameters.

## Scraping

The scraper targets:

```text
https://leagueofcomicgeeks.com/comics/new-comics/YYYY/MM/DD
```

It normalizes requested dates to Wednesday release weeks, retries failed requests, sends a descriptive user agent, waits between requests, deduplicates by League issue URL, and stores results in Supabase.

## First Issue Rules

`isFirstIssue(comic)` marks an issue as first issue when it matches one of these signals:

- issue number parses as `1`
- title includes `#1`
- title includes `One-Shot`
- title includes relaunch/new-volume language

It excludes facsimiles, reprints, later printings, collected editions, trade paperbacks, hardcovers, omnibuses, compendiums, and similar book formats.

## Vercel Cron

`vercel.json` schedules:

```json
{
  "path": "/api/cron/sync",
  "schedule": "0 7 * * 2"
}
```

Set `CRON_SECRET` in Vercel and call the route with:

```text
Authorization: Bearer <CRON_SECRET>
```

Vercel Cron does not always include custom headers by default, so either keep `CRON_SECRET` unset for Vercel-managed cron only or trigger it from a scheduler that can send the bearer token.

## Deployment

1. Create the Supabase schema from `supabase/schema.sql`.
2. Add environment variables in Vercel.
3. Deploy the Next.js app.
4. Run the sync route once to warm the cache.

The app does not use mock data; empty states mean the requested week has not been cached or the scraper returned no releases.

## Running Without Supabase

The issues APIs can run without Supabase credentials by scraping League of Comic Geeks live on the server:

```text
GET /api/issues?week=YYYY-MM-DD
GET /api/issues/first?week=YYYY-MM-DD
```

Those responses include `"cached": false` and `"source": "live"`. Add Supabase environment variables when you want durable caching, week history, and scheduled sync.

## TMDB Setup

Create a TMDB developer account, generate either an API key or read access token, and set `TMDB_API_KEY` or `TMDB_READ_ACCESS_TOKEN`. Movie and TV pages fail gracefully with empty states when credentials are missing.

## AniList Setup

AniList uses a public GraphQL endpoint. The default `ANILIST_API_URL=https://graphql.anilist.co` works without credentials.

## Local Profile

The app creates a browser-local profile on first launch. Use `/settings` to change the display name, export/import profile JSON, clear notifications, reset local data, and customise dashboard sections.
