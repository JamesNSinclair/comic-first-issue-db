import "server-only";

import { getScraperEnv } from "@/lib/env";
import { logger } from "@/lib/logger";
import { cacheScrapedWeek } from "@/lib/supabase/server";
import { addDays, currentReleaseWeek, normalizeReleaseWeek, parseIsoDate } from "@/lib/utils/date";
import { parseLeagueIssueDescription, parseLeagueNewComics } from "@/lib/scraper/parser";

const LEAGUE_BASE_URL = "https://leagueofcomicgeeks.com/comics/new-comics";

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function buildLeagueWeekUrl(week: string) {
  const date = parseIsoDate(week);
  if (!date) {
    throw new Error(`Invalid week date: ${week}`);
  }

  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");

  return `${LEAGUE_BASE_URL}/${year}/${month}/${day}`;
}

async function fetchWithRetry(url: string, retries: number, minDelayMs: number) {
  let lastError: unknown;

  for (let attempt = 1; attempt <= retries; attempt += 1) {
    try {
      const response = await fetch(url, {
        headers: {
          "User-Agent":
            "FirstIssueTracker/0.1 (+https://github.com; respectful weekly cache; contact site owner for removal)",
          Accept: "text/html,application/xhtml+xml",
          "Accept-Language": "en-US,en;q=0.9"
        },
        next: { revalidate: 0 }
      });

      if (!response.ok) {
        throw new Error(`League request failed with ${response.status}`);
      }

      return await response.text();
    } catch (error) {
      lastError = error;
      logger.warn("league_fetch_retry", {
        url,
        attempt,
        retries,
        error: error instanceof Error ? error.message : "unknown_error"
      });

      if (attempt < retries) {
        await sleep(minDelayMs * attempt);
      }
    }
  }

  throw lastError instanceof Error ? lastError : new Error("League request failed");
}

export function normalizeLeagueIssueUrl(issueUrl: string) {
  const url = new URL(issueUrl);
  if (url.hostname !== "leagueofcomicgeeks.com") {
    throw new Error("Only League of Comic Geeks URLs are supported");
  }

  if (!/^\/comic\/\d+\//.test(url.pathname)) {
    throw new Error("URL is not a League issue detail page");
  }

  url.search = "";
  url.hash = "";
  return url.toString();
}

export async function scrapeLeagueWeek(weekInput: string) {
  const env = getScraperEnv();
  const week = normalizeReleaseWeek(weekInput);
  const url = buildLeagueWeekUrl(week);

  logger.info("league_scrape_start", { week, url });
  const html = await fetchWithRetry(url, env.SCRAPER_MAX_RETRIES, env.SCRAPER_MIN_DELAY_MS);
  await sleep(env.SCRAPER_MIN_DELAY_MS);

  const issues = parseLeagueNewComics(html, week);
  logger.info("league_scrape_complete", { week, count: issues.length });

  return { week, issues, sourceUrl: url };
}

export async function scrapeLeagueIssueDescription(issueUrl: string) {
  const env = getScraperEnv();
  const url = normalizeLeagueIssueUrl(issueUrl);

  logger.info("league_description_scrape_start", { url });
  const html = await fetchWithRetry(url, env.SCRAPER_MAX_RETRIES, env.SCRAPER_MIN_DELAY_MS);
  await sleep(env.SCRAPER_MIN_DELAY_MS);

  const description = parseLeagueIssueDescription(html);
  logger.info("league_description_scrape_complete", {
    url,
    found: Boolean(description)
  });

  return { url, description };
}

export async function syncLeagueWeek(weekInput: string) {
  const { week, issues, sourceUrl } = await scrapeLeagueWeek(weekInput);
  const result = await cacheScrapedWeek(week, issues);

  logger.info("league_week_cached", {
    week,
    count: issues.length,
    inserted: result.inserted,
    sourceUrl
  });

  return { week, count: issues.length, sourceUrl };
}

export async function syncDefaultWeeks() {
  const thisWeek = currentReleaseWeek();
  const weeks = [thisWeek, addDays(thisWeek, 7)];
  const results = [];

  for (const week of weeks) {
    results.push(await syncLeagueWeek(week));
  }

  return results;
}
