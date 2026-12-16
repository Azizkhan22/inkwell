// Browser-side helpers for calling our own API routes.

import type { DocumentSummary, User } from "@/lib/types";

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

export const listShares = (documentId: string) =>
  send<{ users: User[] }>("GET", `/api/documents/${documentId}/shares`, undefined, "Couldn't load who has access.");

export const addShare = (documentId: string, email: string) =>
  send<{ user: User }>("POST", `/api/documents/${documentId}/shares`, { email }, "Couldn't share the document.");

export const removeShare = (documentId: string, userId: string) =>
  send("DELETE", `/api/documents/${documentId}/shares/${userId}`, undefined, "Couldn't remove access.");

/** Uploads a file to create a new document from it. */
export async function importFile(file: File): Promise<ApiResult<{ document: DocumentSummary }>> {
  const form = new FormData();
  form.append("file", file);
  try {
    const response = await fetch("/api/documents/import", { method: "POST", body: form });
    const data: unknown = await response.json().catch(() => null);
    if (response.ok) return { ok: true, data: data as { document: DocumentSummary } };
    const message = (data as { error?: unknown } | null)?.error;
    return { ok: false, error: typeof message === "string" ? message : "Couldn't import the file." };
  } catch {
    return { ok: false, error: NETWORK_ERROR };
  }
}
