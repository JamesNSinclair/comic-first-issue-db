import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { enrichIssues, filterIssues, liveIssuesFromScrape, publishersFromIssues } from "@/lib/api/issues";
import { getServerEnv, hasServerEnv } from "@/lib/env";
import { logger } from "@/lib/logger";
import { checkRateLimit, rateLimitHeaders } from "@/lib/rate-limit";
import { scrapeLeagueWeek, syncLeagueWeek } from "@/lib/scraper/scraper";
import { getIssuesByWeek, getPublishersForWeek, hasWeek } from "@/lib/supabase/server";
import { currentReleaseWeek, normalizeReleaseWeek } from "@/lib/utils/date";

export const dynamic = "force-dynamic";

const querySchema = z.object({
  week: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  publisher: z.string().trim().min(1).max(80).optional(),
  search: z.string().trim().min(1).max(100).optional()
});

function clientKey(request: NextRequest) {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
}

export async function GET(request: NextRequest) {
  const rateLimit = checkRateLimit(`first-issues:${clientKey(request)}`, {
    limit: 120,
    windowMs: 60_000
  });
  const headers = rateLimitHeaders(rateLimit);

  if (!rateLimit.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429, headers });
  }

  const parsed = querySchema.safeParse(Object.fromEntries(request.nextUrl.searchParams));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid query parameters" }, { status: 400, headers });
  }

  const week = normalizeReleaseWeek(parsed.data.week ?? currentReleaseWeek());

  try {
    if (!hasServerEnv()) {
      const scraped = await scrapeLeagueWeek(week);
      const liveIssues = liveIssuesFromScrape(scraped.issues);
      const publishers = publishersFromIssues(liveIssues);
      const issues = filterIssues(liveIssues, {
        firstOnly: true,
        publisher: parsed.data.publisher,
        search: parsed.data.search
      });

      return NextResponse.json(
        {
          issues: enrichIssues(issues),
          week,
          cached: false,
          source: "live",
          publishers
        },
        { headers }
      );
    }

    const env = getServerEnv();
    const cached = await hasWeek(week);
    if (!cached && env.AUTO_SYNC_ON_MISS) {
      await syncLeagueWeek(week);
    }

    const issues = await getIssuesByWeek({
      week,
      firstOnly: true,
      publisher: parsed.data.publisher,
      search: parsed.data.search
    });
    const publishers = await getPublishersForWeek(week);

    return NextResponse.json(
      {
        issues: enrichIssues(issues),
        week,
        cached: cached || issues.length > 0,
        source: "supabase",
        publishers
      },
      { headers }
    );
  } catch (error) {
    logger.error("first_issues_api_error", {
      week,
      error: error instanceof Error ? error.message : "unknown_error"
    });

    return NextResponse.json({ error: "Unable to load first issues" }, { status: 500, headers });
  }
}
