import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";

import { AppHeader } from "@/components/AppHeader";
import { DocumentEditor } from "@/components/DocumentEditor";
import { findDocumentForUser, toDetail } from "@/lib/documents";
import { requireUser } from "@/lib/session";
import { listUsers } from "@/lib/users";
import { documentIdSchema } from "@/lib/validation";

type PageProps = { params: Promise<{ id: string }> };

/**
 * The signed-in user and the document, or a redirect to /login, or a 404 when the
 * document doesn't exist or isn't theirs to see. Cached so metadata and page share it.
 */
const load = cache(async (id: string) => {
  const user = await requireUser(`/docs/${id}`);
  if (!documentIdSchema.safeParse(id).success) notFound();

  const found = await findDocumentForUser(id, user.id, { withContent: true });
  if (!found) notFound();

  return { user, isOwner: found.role === "owner", document: toDetail(found.document, found.role) };
});

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { document } = await load((await params).id);
  return { title: document.title };
}

export default async function DocumentPage({ params }: PageProps) {
  const [{ user, isOwner, document }, users] = await Promise.all([load((await params).id), listUsers()]);

  return (
    <>
      <AppHeader currentUser={user} users={users} />
      <DocumentEditor key={document.id} document={document} isOwner={isOwner} users={users} />
    </>
  );
}
