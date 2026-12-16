import { z } from "zod";

import { MAX_TITLE_LENGTH } from "@/lib/config";
import type { User } from "@/lib/types";

// Request body schemas. Shared by API routes and unit tests.

export const MAX_CONTENT_BYTES = 500 * 1024;

export const loginSchema = z.object({
  userId: z.uuid({ error: "Choose a valid user." }),
});

export const documentIdSchema = z.uuid();

export const titleSchema = z
  .string({ error: "Title must be text." })
  .trim()
  .min(1, { error: "Title can't be empty." })
  .max(MAX_TITLE_LENGTH, { error: `Title must be ${MAX_TITLE_LENGTH} characters or fewer.` });

const contentSchema = z
  .string({ error: "Content must be text." })
  .refine((html) => new TextEncoder().encode(html).length <= MAX_CONTENT_BYTES, {
    error: "This document is too large to save (limit 500 KB).",
  });

export const createDocumentSchema = z.object({
  title: titleSchema.optional(),
});

export const updateDocumentSchema = z
  .object({
    title: titleSchema.optional(),
    content: contentSchema.optional(),
  })
  .refine((body) => body.title !== undefined || body.content !== undefined, {
    error: "Nothing to update. Send a title, content, or both.",
  });

/** First validation message, for `{ error }` responses. */
export function firstIssue(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Invalid request.";
}

export const shareSchema = z.object({
  email: z
    .string({ error: "Enter an email address." })
    .trim()
    .toLowerCase()
    .pipe(z.email({ error: "Enter a valid email address." })),
});

type ShareTarget = { ok: true; user: User } | { ok: false; status: number; message: string };

/** Decides whether `target` (looked up by email, or null) can be given access by `ownerId`. */
export function resolveShareTarget(ownerId: string, target: User | null): ShareTarget {
  if (!target) return { ok: false, status: 404, message: "No one with that email has an account." };
  if (target.id === ownerId) return { ok: false, status: 400, message: "You already own this document." };
  return { ok: true, user: target };
}
