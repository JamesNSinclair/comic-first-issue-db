import { NextRequest, NextResponse } from "next/server";

import { getServerEnv, hasServerEnv } from "@/lib/env";
import { logger } from "@/lib/logger";
import { createAniListAdapter } from "@/lib/media/adapters/anilist";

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

  const startedAt = new Date().toISOString();
  const [seasonal, trending] = await Promise.all([
    createAniListAdapter().list("seasonal"),
    createAniListAdapter().list("trending")
  ]);
  const itemsProcessed = seasonal.length + trending.length;
  logger.info("anilist_sync_complete", { itemsProcessed });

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
