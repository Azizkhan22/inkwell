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
      <div role="alert" className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
        <h1 className="text-lg font-semibold text-slate-900">Something went wrong</h1>
        <p className="mt-1.5 text-sm text-slate-600">
          We couldn&apos;t load this page. Please try again in a moment.
        </p>

        {/* In production, Next.js hides server error details from the browser. */}
        {process.env.NODE_ENV === "development" && (
          <pre className="mt-4 overflow-x-auto rounded-lg bg-slate-50 p-3 text-left font-mono text-xs whitespace-pre-wrap text-red-700">
            {error.message}
          </pre>
        )}

        <button
          type="button"
          onClick={reset}
          className="mt-5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        >
          Try again
        </button>
      </div>
    </main>
  );
}
