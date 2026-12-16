import { NextResponse } from "next/server";

import { canShare } from "@/lib/access";
import { handle, jsonError, readJson } from "@/lib/http";
import { loadDocument } from "@/lib/route-auth";
import { addShare, listShares } from "@/lib/shares";
import { findUserByEmail } from "@/lib/users";
import { firstIssue, resolveShareTarget, shareSchema } from "@/lib/validation";

type Context = { params: Promise<{ id: string }> };

const OWNER_ONLY = "Only the owner can manage sharing.";

/** GET /api/documents/:id/shares  →  200 { users: User[] }  (owner only) */
export function GET(_request: Request, context: Context) {
  return handle("GET /api/documents/[id]/shares", async () => {
    const result = await loadDocument((await context.params).id);
    if (result.response) return result.response;
    if (!canShare(result.role)) return jsonError(403, OWNER_ONLY);

    return NextResponse.json({ users: await listShares(result.id) });
  });
}

/** POST /api/documents/:id/shares  { email }  →  201 { user: User }  (owner only) */
export function POST(request: Request, context: Context) {
  return handle("POST /api/documents/[id]/shares", async () => {
    const result = await loadDocument((await context.params).id);
    if (result.response) return result.response;
    if (!canShare(result.role)) return jsonError(403, OWNER_ONLY);

    const body = await readJson(request);
    if (body === undefined) return jsonError(400, "Request body must be JSON.");

    const parsed = shareSchema.safeParse(body);
    if (!parsed.success) return jsonError(400, firstIssue(parsed.error));

    const target = resolveShareTarget(result.user.id, await findUserByEmail(parsed.data.email));
    if (!target.ok) return jsonError(target.status, target.message);

    if ((await addShare(result.id, target.user.id)) === "duplicate") {
      return jsonError(409, `This document is already shared with ${target.user.name}.`);
    }
    return NextResponse.json({ user: target.user }, { status: 201 });
  });
}
