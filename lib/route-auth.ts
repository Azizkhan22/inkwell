import "server-only";

import { findDocumentForUser } from "@/lib/documents";
import { notFound, unauthorized } from "@/lib/http";
import { getCurrentUser } from "@/lib/session";
import { documentIdSchema } from "@/lib/validation";

/**
 * For document routes: the signed-in user plus the document they asked for, or
 * the error response to send. Unknown ids and documents the user can't view
 * both become 404, so ids can't be probed.
 */
export async function loadDocument(documentId: string, withContent = false) {
  const user = await getCurrentUser();
  if (!user) return { response: unauthorized() };

  if (!documentIdSchema.safeParse(documentId).success) return { response: notFound() };

  const found = await findDocumentForUser(documentId, user.id, { withContent });
  if (!found) return { response: notFound() };

  return { user, id: documentId, ...found };
}
