import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { logger } from "@/lib/logger";
import { checkRateLimit, rateLimitHeaders } from "@/lib/rate-limit";
import { normalizeLeagueIssueUrl, scrapeLeagueIssueDescription } from "@/lib/scraper/scraper";

export const dynamic = "force-dynamic";

const querySchema = z.object({
  url: z.string().url()
});

const DESCRIPTION_TTL_MS = 1000 * 60 * 60 * 12;

const descriptionCache = new Map<
  string,
  {
    description: string | null;
    expiresAt: number;
  }
>();

function clientKey(request: NextRequest) {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
}

export async function GET(request: NextRequest) {
  const rateLimit = checkRateLimit(`issue-description:${clientKey(request)}`, {
    limit: 45,
    windowMs: 60_000
  });
  const headers = rateLimitHeaders(rateLimit);

  if (!rateLimit.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429, headers });
  }

  const parsed = querySchema.safeParse(Object.fromEntries(request.nextUrl.searchParams));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid issue URL" }, { status: 400, headers });
  }

  try {
    const normalizedUrl = normalizeLeagueIssueUrl(parsed.data.url);
    const cached = descriptionCache.get(normalizedUrl);
    if (cached && cached.expiresAt > Date.now()) {
      return NextResponse.json(
        {
          url: normalizedUrl,
          description: cached.description,
          cached: true
        },
        { headers }
      );
    }

    const result = await scrapeLeagueIssueDescription(normalizedUrl);
    descriptionCache.set(normalizedUrl, {
      description: result.description,
      expiresAt: Date.now() + DESCRIPTION_TTL_MS
    });

    return NextResponse.json(
      {
        url: normalizedUrl,
        description: result.description,
        cached: false
      },
      { headers }
    );
  } catch (error) {
    logger.error("issue_description_api_error", {
      error: error instanceof Error ? error.message : "unknown_error"
    });

    return NextResponse.json({ error: "Unable to load issue description" }, { status: 500, headers });
  }
}
