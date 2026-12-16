"use client";

import { useEffect } from "react";

type ErrorPageProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

/** Shown when a page fails to render, e.g. the database is unreachable or not configured. */
export default function ErrorPage({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main id="main" className="flex min-h-dvh items-center justify-center px-4 py-12">
      <div role="alert" className="w-full max-w-md rounded-2xl border border-line bg-surface p-6 text-center shadow-sm">
        <h1 className="font-display text-2xl font-medium text-ink">Something went wrong</h1>
        <p className="mt-1.5 text-sm text-ink-muted">
          We couldn&apos;t load this page. Please try again in a moment.
        </p>

        {/* In production, Next.js hides server error details from the browser. */}
        {process.env.NODE_ENV === "development" && (
          <pre className="mt-4 overflow-x-auto rounded-lg bg-paper p-3 text-left font-mono text-xs whitespace-pre-wrap text-danger">
            {error.message}
          </pre>
        )}

        <button
          type="button"
          onClick={reset}
          className="mt-5 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          Try again
        </button>
      </div>
    </main>
  );
}
