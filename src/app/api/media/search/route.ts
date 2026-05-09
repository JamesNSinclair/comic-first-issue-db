import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { createAniListAdapter } from "@/lib/media/adapters/anilist";
import { createTmdbAdapter } from "@/lib/media/adapters/tmdb";
import { logger } from "@/lib/logger";

export const dynamic = "force-dynamic";

const querySchema = z.object({
  q: z.string().trim().min(2).max(100)
});

export async function GET(request: NextRequest) {
  const parsed = querySchema.safeParse(Object.fromEntries(request.nextUrl.searchParams));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid search query" }, { status: 400 });
  }

  try {
    const query = parsed.data.q;
    const [movies, tv, anime] = await Promise.all([
      createTmdbAdapter("film").search?.(query),
      createTmdbAdapter("tv").search?.(query),
      createAniListAdapter().search?.(query)
    ]);

    return NextResponse.json({
      items: [...(movies ?? []), ...(tv ?? []), ...(anime ?? [])].slice(0, 48)
    });
  } catch (error) {
    logger.error("global_search_failed", {
      error: error instanceof Error ? error.message : "unknown_error"
    });
    return NextResponse.json({ error: "Search failed" }, { status: 500 });
  }
}
