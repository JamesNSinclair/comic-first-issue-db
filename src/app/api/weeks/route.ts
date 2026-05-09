import { NextRequest, NextResponse } from "next/server";

import { hasServerEnv } from "@/lib/env";
import { logger } from "@/lib/logger";
import { checkRateLimit, rateLimitHeaders } from "@/lib/rate-limit";
import { listWeeks } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

function clientKey(request: NextRequest) {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
}

export async function GET(request: NextRequest) {
  const rateLimit = checkRateLimit(`weeks:${clientKey(request)}`, {
    limit: 120,
    windowMs: 60_000
  });
  const headers = rateLimitHeaders(rateLimit);

  if (!rateLimit.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429, headers });
  }

  if (!hasServerEnv()) {
    return NextResponse.json(
      {
        weeks: [],
        cached: false,
        source: "live"
      },
      { headers }
    );
  }

  try {
    return NextResponse.json({ weeks: await listWeeks() }, { headers });
  } catch (error) {
    logger.error("weeks_api_error", {
      error: error instanceof Error ? error.message : "unknown_error"
    });

    return NextResponse.json({ error: "Unable to load weeks" }, { status: 500, headers });
  }
}
