// Browser-side helpers for calling our own API routes.

import type { DocumentSummary } from "@/lib/types";

export type ApiResult<T = unknown> = { ok: true; data: T } | { ok: false; error: string };

const NETWORK_ERROR = "Network error. Check your connection and try again.";

async function send<T = unknown>(method: string, url: string, body: unknown, fallback: string): Promise<ApiResult<T>> {
  try {
    const response = await fetch(url, {
      method,
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const data: unknown = response.status === 204 ? null : await response.json().catch(() => null);
    if (response.ok) return { ok: true, data: data as T };

    const message = (data as { error?: unknown } | null)?.error;
    return { ok: false, error: typeof message === "string" ? message : fallback };
  } catch {
    return { ok: false, error: NETWORK_ERROR };
  }
}

export const signInAs = (userId: string) =>
  send("POST", "/api/login", { userId }, "Couldn't sign you in. Please try again.");

export const signOut = () => send("POST", "/api/logout", undefined, "Couldn't sign you out. Please try again.");

export const createDocument = () =>
  send<{ document: DocumentSummary }>("POST", "/api/documents", {}, "Couldn't create a document. Please try again.");

export const updateDocument = (id: string, changes: { title?: string; content?: string }) =>
  send("PATCH", `/api/documents/${id}`, changes, "Couldn't save your changes.");

export const deleteDocument = (id: string) =>
  send("DELETE", `/api/documents/${id}`, undefined, "Couldn't delete the document. Please try again.");
