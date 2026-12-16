import { NextResponse } from "next/server";

import { handle, unauthorized } from "@/lib/http";
import { getCurrentUser } from "@/lib/session";
import { listUsers } from "@/lib/users";

/** GET /api/users  →  200 { users: User[] }  (everyone, for the share picker) */
export function GET() {
  return handle("GET /api/users", async () => {
    if (!(await getCurrentUser())) return unauthorized();
    return NextResponse.json({ users: await listUsers() });
  });
}
