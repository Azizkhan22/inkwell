// Browser-side helpers for calling our own API routes.

/** Reads `{ error }` from a failed API response, with a fallback message. */
export async function errorMessageFrom(response: Response, fallback: string): Promise<string> {
  try {
    const body: unknown = await response.json();
    if (body && typeof body === "object" && "error" in body && typeof body.error === "string") {
      return body.error;
    }
  } catch {
    // Not JSON (e.g. an HTML error page): use the fallback.
  }
  return fallback;
}

/** POST /api/login. Resolves to an error message, or null on success. */
export async function signInAs(userId: string): Promise<string | null> {
  try {
    const response = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId }),
    });
    return response.ok ? null : await errorMessageFrom(response, "Couldn't sign you in. Please try again.");
  } catch {
    return "Network error. Check your connection and try again.";
  }
}

/** POST /api/logout. Resolves to an error message, or null on success. */
export async function signOut(): Promise<string | null> {
  try {
    const response = await fetch("/api/logout", { method: "POST" });
    return response.ok ? null : "Couldn't sign you out. Please try again.";
  } catch {
    return "Network error. Check your connection and try again.";
  }
}
