import "server-only";

import { db } from "@/lib/db";
import type { User } from "@/lib/types";

// Data access for document_shares. Callers check permissions first (lib/access.ts).

/** People a document is shared with (not including the owner), oldest share first. */
export async function listShares(documentId: string): Promise<User[]> {
  const { data, error } = await db()
    .from("document_shares")
    .select("user:users!user_id(id, email, name)")
    .eq("document_id", documentId)
    .order("created_at", { ascending: true });
  if (error) throw new Error(`Failed to list shares: ${error.message}`);
  return (data as unknown as { user: User }[]).map((row) => row.user);
}

export async function addShare(documentId: string, userId: string): Promise<"added" | "duplicate"> {
  const { error } = await db().from("document_shares").insert({ document_id: documentId, user_id: userId });
  if (!error) return "added";
  if (error.code === "23505") return "duplicate"; // primary key violation: already shared
  throw new Error(`Failed to share document: ${error.message}`);
}

/** Returns false when the document wasn't shared with that user. */
export async function removeShare(documentId: string, userId: string): Promise<boolean> {
  const { data, error } = await db()
    .from("document_shares")
    .delete()
    .eq("document_id", documentId)
    .eq("user_id", userId)
    .select("user_id");
  if (error) throw new Error(`Failed to remove share: ${error.message}`);
  return data.length > 0;
}
