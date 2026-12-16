import { NextResponse } from "next/server";

/** Every API error uses the same shape: `{ error: string }`. */
export function jsonError(status: number, message: string) {
  return NextResponse.json({ error: message }, { status });
}

/**
 * Parses a JSON request body. Returns `undefined` when the body is not valid
 * JSON, which callers report as 400.
 *
 * Requiring JSON also helps against cross-site request forgery: a plain HTML
 * form on another site can't send `application/json`, and a cross-origin
 * fetch that does send it is stopped by the CORS preflight.
 */
export async function readJson(request: Request): Promise<unknown> {
  if (!request.headers.get("content-type")?.includes("application/json")) {
    return undefined;
  }
  try {
    return await request.json();
  } catch {
    return undefined;
  }
}
