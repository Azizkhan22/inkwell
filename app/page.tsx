import { AppHeader } from "@/components/AppHeader";
import { DocumentRow } from "@/components/DocumentRow";
import { ImportButton } from "@/components/ImportButton";
import { NewDocumentButton } from "@/components/NewDocumentButton";
import { listDocumentsForUser } from "@/lib/documents";
import { requireUser } from "@/lib/session";
import type { DocumentSummary } from "@/lib/types";
import { listUsers } from "@/lib/users";

export default async function DashboardPage() {
  // Session first: it makes the route dynamic and redirects signed-out visitors
  // before any other query runs.
  const user = await requireUser();
  const [users, { owned, shared }] = await Promise.all([listUsers(), listDocumentsForUser(user.id)]);

  return (
    <>
      <AppHeader currentUser={user} users={users} />
      <main id="main" className="mx-auto max-w-5xl px-4 pt-10 pb-16 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm text-ink-muted">Hi, {user.name}</p>
            <h1 className="font-display text-4xl font-medium text-ink">Your documents</h1>
          </div>
          <div className="flex flex-wrap items-start gap-3">
            <ImportButton />
            <NewDocumentButton />
          </div>
        </div>

        <DocumentSection
          id="owned"
          title="My documents"
          documents={owned}
          empty={
            <>
              <p className="font-display text-xl text-ink">A blank page is waiting</p>
              <p className="mt-1 text-sm text-ink-muted">Create your first document to get started.</p>
            </>
          }
        />

        <DocumentSection
          id="shared"
          title="Shared with me"
          documents={shared}
          shared
          empty={
            <p className="text-sm text-ink-muted">
              Nothing here yet. When someone shares a document with you, it shows up here.
            </p>
          }
        />
      </main>
    </>
  );
}

function DocumentSection({
  id,
  title,
  documents,
  shared = false,
  empty,
}: {
  id: string;
  title: string;
  documents: DocumentSummary[];
  shared?: boolean;
  empty: React.ReactNode;
}) {
  const headingId = `${id}-heading`;
  return (
    <section aria-labelledby={headingId} className="mt-10">
      <h2 id={headingId} className="flex items-baseline gap-2 text-sm font-semibold text-ink">
        {title}
        <span className="font-normal text-ink-muted">{documents.length}</span>
      </h2>

      {documents.length > 0 ? (
        <ul role="list" className="mt-3 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface shadow-sm">
          {documents.map((document) => (
            <DocumentRow key={document.id} document={document} shared={shared} />
          ))}
        </ul>
      ) : (
        <div className="mt-3 rounded-2xl border border-dashed border-line-strong px-6 py-10 text-center">{empty}</div>
      )}
    </section>
  );
}
