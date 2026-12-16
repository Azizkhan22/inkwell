import { canShare } from "@/lib/access";
import { handle, jsonError } from "@/lib/http";
import { loadDocument } from "@/lib/route-auth";
import { removeShare } from "@/lib/shares";
import { documentIdSchema } from "@/lib/validation";

type Context = { params: Promise<{ id: string; userId: string }> };

/** DELETE /api/documents/:id/shares/:userId  →  204  (owner only) */
export function DELETE(_request: Request, context: Context) {
  return handle("DELETE /api/documents/[id]/shares/[userId]", async () => {
    const { id, userId } = await context.params;
    const result = await loadDocument(id);
    if (result.response) return result.response;
    if (!canShare(result.role)) return jsonError(403, "Only the owner can manage sharing.");

    if (!documentIdSchema.safeParse(userId).success) return jsonError(404, "That person doesn't have access.");
    if (!(await removeShare(result.id, userId))) return jsonError(404, "That person doesn't have access.");

    return new Response(null, { status: 204 });
  });
}
