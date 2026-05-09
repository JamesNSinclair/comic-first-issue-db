import { NextRequest, NextResponse } from "next/server";

import { getServerEnv, hasServerEnv } from "@/lib/env";
import { logger } from "@/lib/logger";
import { syncDefaultWeeks } from "@/lib/scraper/scraper";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

function isAuthorized(request: NextRequest) {
  const env = getServerEnv();
  if (!env.CRON_SECRET) {
    return true;
  }

  return request.headers.get("authorization") === `Bearer ${env.CRON_SECRET}`;
}

export async function GET(request: NextRequest) {
  if (!hasServerEnv()) {
    return NextResponse.json({ error: "Supabase environment variables are not configured" }, { status: 503 });
  }

  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const results = await syncDefaultWeeks();
    return NextResponse.json({ ok: true, results });
  } catch (error) {
    logger.error("cron_sync_error", {
      error: error instanceof Error ? error.message : "unknown_error"
    });

    return NextResponse.json({ error: "Sync failed" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  return GET(request);
}
