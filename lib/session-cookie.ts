// Session cookie settings shared by the middleware (edge runtime), route
// handlers and server components. Keep this file free of Node/server-only imports.

/** Name of the httpOnly cookie that holds the signed-in user's id (mock auth). */
export const SESSION_COOKIE = "uid";

export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

export const sessionCookieOptions = {
  httpOnly: true, // not readable from JavaScript
  sameSite: "lax", // not sent on cross-site POSTs
  secure: process.env.NODE_ENV === "production", // HTTPS only in production
  path: "/",
  maxAge: SESSION_MAX_AGE_SECONDS,
} as const;

/**
 * Returns `path` if it is a safe same-site path to redirect to after sign-in,
 * otherwise "/". Blocks open redirects such as "//evil.com" or "https://evil.com".
 */
export function safeRedirectPath(path: string | null | undefined): string {
  if (!path || !path.startsWith("/") || path.startsWith("//") || path.startsWith("/\\")) {
    return "/";
  }
  if (path === "/login" || path.startsWith("/login?") || path.startsWith("/login/")) {
    return "/";
  }
  return path;
}
