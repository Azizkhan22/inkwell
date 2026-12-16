import { NextResponse } from "next/server";

import { createDocument } from "@/lib/documents";
import { handle, jsonError, unauthorized } from "@/lib/http";
import { convertFile, ImportError, MAX_IMPORT_BYTES } from "@/lib/import";
import { getCurrentUser } from "@/lib/session";

/**
 * POST /api/documents/import  (multipart form, field "file")
 *   →  201 { document: DocumentSummary }
 *
 * Accepts .txt, .md and .docx up to 2 MB and creates a new document owned by
 * the signed-in user. The title is the file name without its extension.
 */
export function POST(request: Request) {
  return handle("POST /api/documents/import", async () => {
    const user = await getCurrentUser();
    if (!user) return unauthorized();

    let form: FormData;
    try {
      form = await request.formData();
    } catch {
      return jsonError(400, "Upload a file using a multipart form.");
    }

    const file = form.get("file");
    if (!(file instanceof File)) return jsonError(400, "Choose a file to import.");
    if (file.size > MAX_IMPORT_BYTES) return jsonError(413, "This file is too large. Maximum size is 2 MB.");

    try {
      const { title, html } = await convertFile(file.name, Buffer.from(await file.arrayBuffer()));
      const document = await createDocument(user.id, { title, content: html });
      return NextResponse.json({ document }, { status: 201 });
    } catch (error) {
      if (error instanceof ImportError) return jsonError(400, error.message);
      throw error;
    }
  });
}
