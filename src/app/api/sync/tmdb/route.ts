import { NextRequest, NextResponse } from "next/server";

import { getServerEnv, hasServerEnv } from "@/lib/env";
import { logger } from "@/lib/logger";
import { createTmdbAdapter, hasTmdbCredentials } from "@/lib/media/adapters/tmdb";

export const dynamic = "force-dynamic";

function authorized(request: NextRequest) {
  if (!hasServerEnv()) {
    return true;
  }

  const env = getServerEnv();
  return !env.CRON_SECRET || request.headers.get("authorization") === `Bearer ${env.CRON_SECRET}`;
}

export async function GET(request: NextRequest) {
  if (!authorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!hasTmdbCredentials()) {
    return NextResponse.json({
      ok: true,
      configured: false,
      itemsProcessed: 0,
      message: "TMDB credentials are not configured."
    });
  }

  const startedAt = new Date().toISOString();
  const [upcomingMovies, trendingMovies, tvUpdates] = await Promise.all([
    createTmdbAdapter("film").list("upcoming"),
    createTmdbAdapter("film").list("trending"),
    createTmdbAdapter("tv").list("on-the-air")
  ]);

  const itemsProcessed = upcomingMovies.length + trendingMovies.length + tvUpdates.length;
  logger.info("tmdb_sync_complete", { itemsProcessed });

  return NextResponse.json({
    ok: true,
    configured: true,
    startedAt,
    completedAt: new Date().toISOString(),
    itemsProcessed
  });
}

export async function POST(request: NextRequest) {
  return GET(request);
}
