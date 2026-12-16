import { NextResponse } from "next/server";

/** Every API error uses the same shape: `{ error: string }`. */
export function jsonError(status: number, message: string) {
  return NextResponse.json({ error: message }, { status });
}

export const unauthorized = () => jsonError(401, "Please sign in to continue.");
export const notFound = () => jsonError(404, "Document not found.");

/**
 * Runs a route handler body and turns unexpected errors into a logged 500,
 * so clients always get JSON and internals never leak.
 */
export async function handle(label: string, run: () => Promise<Response>): Promise<Response> {
  try {
    return await run();
  } catch (error) {
    console.error(`[${label}]`, error);
    return jsonError(500, "Something went wrong. Please try again.");
  }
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
