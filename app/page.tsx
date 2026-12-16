import { AppHeader } from "@/components/AppHeader";
import { DocumentIcon } from "@/components/icons";
import { requireUser } from "@/lib/session";
import { listUsers } from "@/lib/users";

export default async function HomePage() {
  // Session first: reading the cookie marks this route as dynamic (never prerendered)
  // and redirects signed-out visitors before we touch the database.
  const user = await requireUser();
  const users = await listUsers();

  return (
    <>
      <AppHeader currentUser={user} users={users} />
      <main id="main" className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Welcome, {user.name}</h1>
        <p className="mt-1 text-sm text-slate-600">Signed in as {user.email}</p>

        <section aria-labelledby="documents-heading" className="mt-10">
          <h2 id="documents-heading" className="text-sm font-semibold text-slate-900">
            My documents
          </h2>
          <div className="mt-3 flex flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
            <span className="flex size-11 items-center justify-center rounded-full bg-slate-100 text-slate-500">
              <DocumentIcon className="size-5" />
            </span>
            <p className="mt-4 font-medium text-slate-900">No documents yet</p>
            <p className="mt-1 max-w-xs text-sm text-slate-600">
              Documents you create or import will appear here.
            </p>
          </div>
        </section>
      </main>
    </>
  );
}
