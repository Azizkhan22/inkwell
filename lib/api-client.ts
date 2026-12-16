// Browser-side helpers for calling our own API routes.
// Each resolves to an error message to show the user, or null on success.

async function send(method: string, url: string, body: unknown, fallback: string): Promise<string | null> {
  try {
    const response = await fetch(url, {
      method,
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    if (response.ok) return null;

    const data: unknown = await response.json().catch(() => null);
    const message = (data as { error?: unknown } | null)?.error;
    return typeof message === "string" ? message : fallback;
  } catch {
    return "Network error. Check your connection and try again.";
  }
}

export const signInAs = (userId: string) =>
  send("POST", "/api/login", { userId }, "Couldn't sign you in. Please try again.");

export const signOut = () => send("POST", "/api/logout", undefined, "Couldn't sign you out. Please try again.");

export const createDocument = () =>
  send("POST", "/api/documents", {}, "Couldn't create a document. Please try again.");

export const renameDocument = (id: string, title: string) =>
  send("PATCH", `/api/documents/${id}`, { title }, "Couldn't rename the document. Please try again.");

export const deleteDocument = (id: string) =>
  send("DELETE", `/api/documents/${id}`, undefined, "Couldn't delete the document. Please try again.");
