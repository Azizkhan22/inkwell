// File-import limits shared by the browser (quick checks) and the server (real checks).
// Keep this free of server-only imports so it can ship to the client.

export const MAX_IMPORT_BYTES = 2 * 1024 * 1024;
export const SUPPORTED_EXTENSIONS = [".txt", ".md", ".docx"] as const;
export const IMPORT_HINT = "Supported: .txt, .md, .docx — max 2 MB";

/** ".MD" for "Notes.MD"; "" when there is no extension. */
export function extensionOf(filename: string): string {
  const dot = filename.lastIndexOf(".");
  return dot === -1 ? "" : filename.slice(dot).toLowerCase();
}
