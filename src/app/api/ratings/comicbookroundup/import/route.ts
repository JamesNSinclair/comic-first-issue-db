import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { getServerEnv, hasServerEnv } from "@/lib/env";
import { logger } from "@/lib/logger";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const importSchema = z.object({
  mediaId: z.string().uuid(),
  comicbookroundupUrl: z.string().url(),
  criticRating: z.number().min(0).max(10).nullable().optional(),
  criticReviewCount: z.number().int().min(0).nullable().optional(),
  userRating: z.number().min(0).max(10).nullable().optional(),
  userReviewCount: z.number().int().min(0).nullable().optional(),
  confidenceScore: z.number().min(0).max(1).default(1)
});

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

  const parsed = importSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid rating payload" }, { status: 400 });
  }

  if (!hasServerEnv()) {
    return NextResponse.json({
      ok: true,
      persisted: false,
      message: "Supabase is not configured. Payload validated but was not stored."
    });
  }

  const supabase = createServerSupabaseClient();
  const payload = {
    media_id: parsed.data.mediaId,
    comicbookroundup_url: parsed.data.comicbookroundupUrl,
    critic_rating: parsed.data.criticRating ?? null,
    critic_review_count: parsed.data.criticReviewCount ?? null,
    user_rating: parsed.data.userRating ?? null,
    user_review_count: parsed.data.userReviewCount ?? null,
    rating_confidence_score: parsed.data.confidenceScore,
    rating_last_checked_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };

  const { error } = await supabase.from("comic_ratings").upsert(payload, {
    onConflict: "media_id"
  });

  if (error) {
    logger.error("comicbookroundup_manual_import_failed", { error: error.message });
    return NextResponse.json({ error: "Unable to store rating" }, { status: 500 });
  }

  return NextResponse.json({ ok: true, persisted: true });
}
