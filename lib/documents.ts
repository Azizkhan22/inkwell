import "server-only";

import { permissionsFor, roleFor, type DocumentRole } from "@/lib/access";
import { db } from "@/lib/db";
import type { DocumentDetail, DocumentSummary, User } from "@/lib/types";

// Data access only. Callers check permissions first (see lib/access.ts).

const SUMMARY_COLUMNS = "id, title, created_at, updated_at, owner:users!owner_id(id, email, name)";

type DocumentRow = {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
  owner: User;
  owner_id?: string;
  content?: string;
};

function toSummary(row: DocumentRow): DocumentSummary {
  return {
    id: row.id,
    title: row.title,
    owner: row.owner,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

const byMostRecentlyUpdated = (a: DocumentSummary, b: DocumentSummary) =>
  b.updatedAt.localeCompare(a.updatedAt);

/** Documents the user owns and documents shared with them, newest edits first. */
export async function listDocumentsForUser(
  userId: string,
): Promise<{ owned: DocumentSummary[]; shared: DocumentSummary[] }> {
  const [owned, shared] = await Promise.all([
    db()
      .from("documents")
      .select(SUMMARY_COLUMNS)
      .eq("owner_id", userId)
      .order("updated_at", { ascending: false }),
    db().from("document_shares").select(`document:documents(${SUMMARY_COLUMNS})`).eq("user_id", userId),
  ]);
  if (owned.error) throw new Error(`Failed to list documents: ${owned.error.message}`);
  if (shared.error) throw new Error(`Failed to list shared documents: ${shared.error.message}`);

  return {
    owned: (owned.data as unknown as DocumentRow[]).map(toSummary),
    shared: (shared.data as unknown as { document: DocumentRow }[])
      .map(({ document }) => toSummary(document))
      .sort(byMostRecentlyUpdated),
  };
}

/**
 * Loads a document together with the user's role on it. Returns null when the
 * document doesn't exist or the user has no access: callers answer 404 either way.
 * `id` must already be a valid UUID.
 */
export async function findDocumentForUser(
  id: string,
  userId: string,
  { withContent = false } = {},
): Promise<{ role: DocumentRole; document: DocumentSummary & { content?: string } } | null> {
  const columns = `${SUMMARY_COLUMNS}, owner_id${withContent ? ", content" : ""}`;
  const [doc, share] = await Promise.all([
    db().from("documents").select(columns).eq("id", id).maybeSingle(),
    db()
      .from("document_shares")
      .select("document_id")
      .eq("document_id", id)
      .eq("user_id", userId)
      .maybeSingle(),
  ]);
  if (doc.error) throw new Error(`Failed to load document: ${doc.error.message}`);
  if (share.error) throw new Error(`Failed to load document access: ${share.error.message}`);
  if (!doc.data) return null;

  const row = doc.data as unknown as DocumentRow;
  const role = roleFor(row.owner_id!, userId, share.data !== null);
  if (!role) return null;

  return { role, document: { ...toSummary(row), content: row.content } };
}

export function toDetail(document: DocumentSummary & { content?: string }, role: DocumentRole): DocumentDetail {
  return { ...document, content: document.content ?? "", permissions: permissionsFor(role) };
}

export async function createDocument(
  ownerId: string,
  fields: { title?: string; content?: string } = {},
): Promise<DocumentSummary> {
  const { data, error } = await db()
    .from("documents")
    .insert({ owner_id: ownerId, ...fields })
    .select(SUMMARY_COLUMNS)
    .single();
  if (error) throw new Error(`Failed to create document: ${error.message}`);
  return toSummary(data as unknown as DocumentRow);
}

export async function updateDocument(
  id: string,
  changes: { title?: string; content?: string },
): Promise<DocumentSummary> {
  const { data, error } = await db()
    .from("documents")
    .update(changes)
    .eq("id", id)
    .select(SUMMARY_COLUMNS)
    .single();
  if (error) throw new Error(`Failed to update document: ${error.message}`);
  return toSummary(data as unknown as DocumentRow);
}

export async function deleteDocument(id: string): Promise<void> {
  const { error } = await db().from("documents").delete().eq("id", id);
  if (error) throw new Error(`Failed to delete document: ${error.message}`);
}
