// Turns uploaded files into editor HTML. Pure functions, no database or request
// objects, so they're easy to unit test. The HTML is also sanitized again when
// Tiptap loads it, because its schema drops tags it doesn't support.

import mammoth from "mammoth";
import { Marked } from "marked";

import { MAX_TITLE_LENGTH } from "@/lib/config";
import { extensionOf, IMPORT_HINT, MAX_IMPORT_BYTES, SUPPORTED_EXTENSIONS } from "@/lib/import-rules";
import { MAX_CONTENT_BYTES } from "@/lib/validation";

export { extensionOf, IMPORT_HINT, MAX_IMPORT_BYTES, SUPPORTED_EXTENSIONS };

/** A problem with the uploaded file that's safe to show to the user. */
export class ImportError extends Error {}

const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Raw HTML inside markdown is shown as text instead of being passed through.
const markdown = new Marked({ renderer: { html: ({ text }) => escapeHtml(text) } });

/** "Q1 plan.final.md" → "Q1 plan.final". Falls back when nothing is left. */
export function titleFromFilename(filename: string): string {
  const name = filename.split(/[\\/]/).pop() ?? "";
  const dot = name.lastIndexOf(".");
  const base = (dot > 0 ? name.slice(0, dot) : name).trim();
  return (base || "Imported document").slice(0, MAX_TITLE_LENGTH);
}

/** Each non-empty line becomes a paragraph. */
export function textToHtml(text: string): string {
  return text
    .split(/\r\n|\r|\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => `<p>${escapeHtml(line)}</p>`)
    .join("");
}

export function markdownToHtml(source: string): string {
  return markdown.parse(source, { async: false });
}

export async function docxToHtml(data: Buffer): Promise<string> {
  try {
    return (await mammoth.convertToHtml({ buffer: data })).value;
  } catch {
    throw new ImportError("This .docx file couldn't be read. Is it a valid Word document?");
  }
}

/** Converts a file to HTML plus a title. Throws ImportError for anything the user should fix. */
export async function convertFile(filename: string, data: Buffer): Promise<{ title: string; html: string }> {
  const extension = extensionOf(filename);
  if (!(SUPPORTED_EXTENSIONS as readonly string[]).includes(extension)) {
    throw new ImportError(`Unsupported file type. ${IMPORT_HINT}.`);
  }
  if (data.length === 0) throw new ImportError("This file is empty.");
  if (data.length > MAX_IMPORT_BYTES) throw new ImportError("This file is too large. Maximum size is 2 MB.");

  let html: string;
  if (extension === ".docx") html = await docxToHtml(data);
  else if (extension === ".md") html = markdownToHtml(data.toString("utf8"));
  else html = textToHtml(data.toString("utf8"));

  // Nothing visible left, e.g. a file with only blank lines or an empty Word document.
  if (!html.replace(/<[^>]*>/g, "").trim()) throw new ImportError("This file has no text to import.");

  if (Buffer.byteLength(html) > MAX_CONTENT_BYTES) {
    throw new ImportError("This file is too large to import as a document (limit 500 KB of content).");
  }

  return { title: titleFromFilename(filename), html };
}
