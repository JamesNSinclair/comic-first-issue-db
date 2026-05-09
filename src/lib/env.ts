import { z } from "zod";

const supabaseEnvSchema = z.object({
  SUPABASE_URL: z.string().url(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
  CRON_SECRET: z.string().optional(),
  AUTO_SYNC_ON_MISS: z
    .enum(["true", "false"])
    .optional()
    .transform((value) => value === "true")
});

const scraperEnvSchema = z.object({
  SCRAPER_MIN_DELAY_MS: z.coerce.number().int().positive().default(1500),
  SCRAPER_MAX_RETRIES: z.coerce.number().int().positive().default(3)
});

export function getServerEnv() {
  return supabaseEnvSchema.parse(process.env);
}

export function getScraperEnv() {
  return scraperEnvSchema.parse(process.env);
}

export function hasServerEnv() {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}
