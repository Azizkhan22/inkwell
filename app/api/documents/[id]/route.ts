import { NextResponse } from "next/server";

import { canDelete, canEdit } from "@/lib/access";
import { deleteDocument, findDocumentForUser, toDetail, updateDocument } from "@/lib/documents";
import { handle, jsonError, notFound, readJson, unauthorized } from "@/lib/http";
import { getCurrentUser } from "@/lib/session";
import { documentIdSchema, firstIssue, updateDocumentSchema } from "@/lib/validation";

type Context = { params: Promise<{ id: string }> };

/**
 * Signed-in user + the document they asked for, or the error response to send.
 * Unknown ids and documents the user can't view both become 404.
 */
async function load(context: Context, withContent = false) {
  const user = await getCurrentUser();
  if (!user) return { response: unauthorized() };

  const { id } = await context.params;
  if (!documentIdSchema.safeParse(id).success) return { response: notFound() };

  const found = await findDocumentForUser(id, user.id, { withContent });
  if (!found) return { response: notFound() };

  return { id, ...found };
}

/** GET /api/documents/:id  →  200 { document: DocumentDetail } */
export function GET(_request: Request, context: Context) {
  return handle("GET /api/documents/[id]", async () => {
    const result = await load(context, true);
    if (result.response) return result.response;

    return NextResponse.json({ document: toDetail(result.document, result.role) });
  });
}

/** PATCH /api/documents/:id  { title?, content? }  →  200 { document: DocumentSummary } */
export function PATCH(request: Request, context: Context) {
  return handle("PATCH /api/documents/[id]", async () => {
    const result = await load(context);
    if (result.response) return result.response;
    if (!canEdit(result.role)) return notFound();

    const body = await readJson(request);
    if (body === undefined) return jsonError(400, "Request body must be JSON.");

    const parsed = updateDocumentSchema.safeParse(body);
    if (!parsed.success) return jsonError(400, firstIssue(parsed.error));

    const document = await updateDocument(result.id, parsed.data);
    return NextResponse.json({ document });
  });
}

/** DELETE /api/documents/:id  →  204 (owner only) */
export function DELETE(_request: Request, context: Context) {
  return handle("DELETE /api/documents/[id]", async () => {
    const result = await load(context);
    if (result.response) return result.response;
    // Collaborators already know the document exists, so a clear 403 is fine here.
    if (!canDelete(result.role)) return jsonError(403, "Only the owner can delete this document.");

    await deleteDocument(result.id);
    return new NextResponse(null, { status: 204 });
  });
}
