import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { createTmdbAdapter, hasTmdbCredentials } from "@/lib/media/adapters/tmdb";

export const dynamic = "force-dynamic";

const querySchema = z.object({
  category: z.enum(["upcoming", "on-the-air", "airing-today", "new-series", "trending", "popular"]).default("on-the-air"),
  page: z.coerce.number().int().positive().max(500).default(1)
});

export async function GET(request: NextRequest) {
  const parsed = querySchema.safeParse(Object.fromEntries(request.nextUrl.searchParams));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid query parameters" }, { status: 400 });
  }

  const adapter = createTmdbAdapter("tv");
  const items = await adapter.list(parsed.data.category, { page: parsed.data.page });

  return NextResponse.json({
    items,
    source: "tmdb",
    category: parsed.data.category,
    configured: hasTmdbCredentials()
  });
}
