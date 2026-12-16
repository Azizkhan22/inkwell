import { NextResponse } from "next/server";

import { createDocument, listDocumentsForUser } from "@/lib/documents";
import { handle, jsonError, readJson, unauthorized } from "@/lib/http";
import { getCurrentUser } from "@/lib/session";
import { createDocumentSchema, firstIssue } from "@/lib/validation";

/** GET /api/documents  →  200 { owned: DocumentSummary[], shared: DocumentSummary[] } */
export function GET() {
  return handle("GET /api/documents", async () => {
    const user = await getCurrentUser();
    if (!user) return unauthorized();

    return NextResponse.json(await listDocumentsForUser(user.id));
  });
}

/** POST /api/documents  { title? }  →  201 { document: DocumentSummary } */
export function POST(request: Request) {
  return handle("POST /api/documents", async () => {
    const user = await getCurrentUser();
    if (!user) return unauthorized();

    const body = await readJson(request);
    if (body === undefined) return jsonError(400, "Request body must be JSON.");

    const parsed = createDocumentSchema.safeParse(body);
    if (!parsed.success) return jsonError(400, firstIssue(parsed.error));

    const document = await createDocument(user.id, parsed.data.title);
    return NextResponse.json({ document }, { status: 201 });
  });
}
