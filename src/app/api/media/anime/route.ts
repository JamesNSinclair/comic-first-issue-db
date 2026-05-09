import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { createAniListAdapter } from "@/lib/media/adapters/anilist";

export const dynamic = "force-dynamic";

const querySchema = z.object({
  category: z.enum(["seasonal", "upcoming", "trending", "new-series"]).default("seasonal"),
  page: z.coerce.number().int().positive().max(50).default(1)
});

export async function GET(request: NextRequest) {
  const parsed = querySchema.safeParse(Object.fromEntries(request.nextUrl.searchParams));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid query parameters" }, { status: 400 });
  }

  const adapter = createAniListAdapter();
  const items = await adapter.list(parsed.data.category, { page: parsed.data.page });

  return NextResponse.json({
    items,
    source: "anilist",
    category: parsed.data.category,
    configured: true
  });
}
