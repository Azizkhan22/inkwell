import "server-only";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";

const envSchema = z.object({
  SUPABASE_URL: z.url({ error: "SUPABASE_URL must be a valid URL" }),
  SUPABASE_SERVICE_ROLE_KEY: z
    .string({ error: "SUPABASE_SERVICE_ROLE_KEY is required" })
    .min(1, { error: "SUPABASE_SERVICE_ROLE_KEY is required" }),
});

let client: SupabaseClient | undefined;

/**
 * Server-only Supabase client using the service-role key.
 *
 * It bypasses Row Level Security, so every caller is responsible for checking
 * access first (see lib/access.ts). The `server-only` import makes the build
 * fail if this module is ever pulled into a client bundle.
 */
export function db(): SupabaseClient {
  if (client) return client;

  const env = envSchema.safeParse(process.env);
  if (!env.success) {
    const problems = env.error.issues.map((issue) => issue.message).join("; ");
    throw new Error(
      `Supabase is not configured: ${problems}. ` +
        "Copy .env.example to .env.local, fill in the values, and restart the dev server.",
    );
  }

  client = createClient(env.data.SUPABASE_URL, env.data.SUPABASE_SERVICE_ROLE_KEY, {
    auth: {
      // No Supabase Auth sessions on the server: we authenticate with our own cookie.
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
  return client;
}
