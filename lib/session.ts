import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { z } from "zod";

import { SESSION_COOKIE } from "@/lib/session-cookie";
import type { User } from "@/lib/types";
import { getUserById } from "@/lib/users";

const uidSchema = z.uuid();

/**
 * The signed-in user, or null if the cookie is missing, malformed, or points
 * to a user that no longer exists. Cached per request, so layouts and pages
 * can both call it without extra database queries.
 *
 * MOCK AUTH: the cookie holds a plain user id and is trusted as-is. Anyone who
 * can set a cookie can become any user. Fine for a demo, never for production.
 */
export const getCurrentUser = cache(async (): Promise<User | null> => {
  const uid = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!uid || !uidSchema.safeParse(uid).success) return null;
  return getUserById(uid);
});

/**
 * For pages: returns the signed-in user or redirects to /login, which sends
 * the user back to `returnTo` after they sign in.
 */
export async function requireUser(returnTo = "/"): Promise<User> {
  const user = await getCurrentUser();
  if (!user) {
    const query = returnTo === "/" ? "" : `?next=${encodeURIComponent(returnTo)}`;
    redirect(`/login${query}`);
  }
  return user;
}
