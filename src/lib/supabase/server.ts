import "server-only";

import { createClient } from "@supabase/supabase-js";

import { getServerEnv } from "@/lib/env";
import type { ComicIssue, ScrapedComic, WeekRecord } from "@/types/comic";

export function createServerSupabaseClient() {
  const env = getServerEnv();

  return createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  });
}

export async function getIssuesByWeek(options: {
  week: string;
  firstOnly?: boolean;
  publisher?: string;
  search?: string;
}) {
  const supabase = createServerSupabaseClient();
  let query = supabase
    .from("issues")
    .select("*")
    .eq("release_date", options.week)
    .order("is_first_issue", { ascending: false })
    .order("publisher", { ascending: true })
    .order("title", { ascending: true });

  if (options.firstOnly) {
    query = query.eq("is_first_issue", true);
  }

  if (options.publisher) {
    query = query.eq("publisher", options.publisher);
  }

  if (options.search) {
    query = query.ilike("title", `%${options.search}%`);
  }

  const { data, error } = await query;
  if (error) {
    throw error;
  }

  return (data ?? []) as ComicIssue[];
}

export async function getPublishersForWeek(week: string) {
  const supabase = createServerSupabaseClient();
  const { data, error } = await supabase
    .from("issues")
    .select("publisher")
    .eq("release_date", week)
    .order("publisher", { ascending: true });

  if (error) {
    throw error;
  }

  return Array.from(new Set(((data ?? []) as Pick<ComicIssue, "publisher">[]).map((row) => row.publisher))).filter(
    Boolean
  );
}

export async function listWeeks() {
  const supabase = createServerSupabaseClient();
  const { data, error } = await supabase
    .from("weeks")
    .select("*")
    .order("week_start", { ascending: false })
    .limit(104);

  if (error) {
    throw error;
  }

  return (data ?? []) as WeekRecord[];
}

export async function hasWeek(week: string) {
  const supabase = createServerSupabaseClient();
  const { data, error } = await supabase
    .from("weeks")
    .select("id")
    .eq("week_start", week)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return Boolean(data);
}

export async function cacheScrapedWeek(week: string, issues: ScrapedComic[]) {
  const supabase = createServerSupabaseClient();

  const { error: weekError } = await supabase.from("weeks").upsert(
    {
      week_start: week,
      scraped_at: new Date().toISOString()
    },
    { onConflict: "week_start" }
  );

  if (weekError) {
    throw weekError;
  }

  if (issues.length === 0) {
    return { inserted: 0 };
  }

  const { error } = await supabase.from("issues").upsert(issues, {
    onConflict: "issue_url",
    ignoreDuplicates: false
  });

  if (error) {
    throw error;
  }

  return { inserted: issues.length };
}
