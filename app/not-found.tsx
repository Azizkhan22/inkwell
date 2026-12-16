import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="flex min-h-dvh items-center justify-center px-4 py-12">
      <div className="w-full max-w-md text-center">
        <p className="text-sm font-medium text-ink-muted">404</p>
        <h1 className="mt-2 font-display text-3xl font-medium text-ink">We couldn&apos;t find that document</h1>
        <p className="mt-3 text-ink-muted">
          It may have been deleted, or it hasn&apos;t been shared with you.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex h-10 items-center rounded-lg bg-accent px-4 text-sm font-medium text-white shadow-sm transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          Back to your documents
        </Link>
      </div>
    </main>
  );
}
