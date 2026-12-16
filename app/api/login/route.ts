import { NextResponse } from "next/server";

import { jsonError, readJson } from "@/lib/http";
import { SESSION_COOKIE, sessionCookieOptions } from "@/lib/session-cookie";
import { getUserById } from "@/lib/users";
import { loginSchema } from "@/lib/validation";

/**
 * POST /api/login  { userId: string }  →  200 { user }
 *
 * Mock sign-in: sets an httpOnly cookie holding the chosen user's id.
 * Also used by the header's user switcher.
 */
export async function POST(request: Request) {
  const body = await readJson(request);
  if (body === undefined) {
    return jsonError(400, "Request body must be JSON.");
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(400, parsed.error.issues[0]?.message ?? "Invalid request.");
  }

  try {
    const user = await getUserById(parsed.data.userId);
    if (!user) return jsonError(404, "That user doesn't exist.");

    const response = NextResponse.json({ user });
    response.cookies.set(SESSION_COOKIE, user.id, sessionCookieOptions);
    return response;
  } catch (error) {
    console.error("[POST /api/login]", error);
    return jsonError(500, "Couldn't sign you in. Please try again.");
  }
}
