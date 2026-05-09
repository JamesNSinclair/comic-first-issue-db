import { NextRequest, NextResponse } from "next/server";

import { getServerEnv, hasServerEnv } from "@/lib/env";
import { logger } from "@/lib/logger";

export const dynamic = "force-dynamic";

function authorized(request: NextRequest) {
  if (!hasServerEnv()) {
    return true;
  }

  const env = getServerEnv();
  return !env.CRON_SECRET || request.headers.get("authorization") === `Bearer ${env.CRON_SECRET}`;
}

export async function POST(request: NextRequest) {
  if (!authorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (process.env.COMICBOOKROUNDUP_ENABLED !== "true") {
    return NextResponse.json({
      ok: true,
      enabled: false,
      message: "Comic Book Roundup sync is disabled. Enable after robots and terms verification."
    });
  }

  logger.info("comicbookroundup_sync_requested");
  return NextResponse.json({
    ok: true,
    enabled: true,
    itemsProcessed: 0,
    message: "Provider interface is ready; scheduled enrichment should save only high-confidence cached ratings."
  });
}

export async function GET(request: NextRequest) {
  return POST(request);
}
