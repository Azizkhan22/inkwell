"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { Button } from "@/components/Button";
import { Dialog } from "@/components/Dialog";
import { DocumentIcon, PencilIcon, TrashIcon } from "@/components/icons";
import { deleteDocument, updateDocument, type ApiResult } from "@/lib/api-client";
import { MAX_TITLE_LENGTH } from "@/lib/config";
import { formatRelative } from "@/lib/format";
import type { DocumentSummary } from "@/lib/types";

type DocumentRowProps = {
  document: DocumentSummary;
  /** Set on "Shared with me" rows: shows the owner and hides Delete. */
  shared?: boolean;
};

type Action = "rename" | "delete" | null;

export function DocumentRow({ document, shared = false }: DocumentRowProps) {
  const router = useRouter();
  const [action, setAction] = useState<Action>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function open(next: Action) {
    setError(null);
    setAction(next);
  }

  /** Runs the request; on success closes the dialog together with the refreshed list. */
  function run(request: () => Promise<ApiResult>) {
    setError(null);
    startTransition(async () => {
      const result = await request();
      if (!result.ok) return setError(result.error);
      startTransition(() => {
        setAction(null);
        router.refresh();
      });
    });
  }

  function handleRename(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const title = String(new FormData(event.currentTarget).get("title") ?? "").trim();
    if (!title) return setError("Title can't be empty.");
    if (title === document.title) return setAction(null);
    run(() => updateDocument(document.id, { title }));
  }

  return (
    <li className="relative flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-paper/60 sm:gap-4 sm:px-5">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent">
        <DocumentIcon className="size-5" />
      </span>

      <div className="min-w-0 flex-1">
        {/* The link's ::after covers the whole row, so the row is one big click target. */}
        <Link
          href={`/docs/${document.id}`}
          className="block truncate font-display text-lg leading-snug font-medium text-ink outline-none after:absolute after:inset-0 focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-accent"
        >
          {document.title}
        </Link>
        <p className="truncate text-sm text-ink-muted">
          {shared && `${document.owner.name} · `}
          Edited{" "}
          <time dateTime={document.updatedAt} suppressHydrationWarning>
            {formatRelative(document.updatedAt)}
          </time>
        </p>
      </div>

      <div className="relative z-10 flex shrink-0 items-center gap-1">
        <IconButton label={`Rename ${document.title}`} onClick={() => open("rename")}>
          <PencilIcon className="size-4" />
        </IconButton>
        {!shared && (
          <IconButton label={`Delete ${document.title}`} danger onClick={() => open("delete")}>
            <TrashIcon className="size-4" />
          </IconButton>
        )}
      </div>

      <Dialog
        open={action !== null}
        onClose={() => setAction(null)}
        busy={pending}
        title={action === "delete" ? "Delete this document?" : "Rename document"}
      >
        {action === "rename" && (
          <form onSubmit={handleRename} noValidate className="mt-4">
            <label htmlFor={`title-${document.id}`} className="text-sm font-medium text-ink">
              Title
            </label>
            <input
              id={`title-${document.id}`}
              name="title"
              defaultValue={document.title}
              maxLength={MAX_TITLE_LENGTH}
              autoComplete="off"
              onFocus={(event) => event.currentTarget.select()}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? `title-error-${document.id}` : undefined}
              className="mt-1.5 block h-11 w-full rounded-lg border border-line-strong bg-surface px-3 text-ink focus:border-accent focus:outline-2 focus:outline-accent/25"
            />
            <ErrorText id={`title-error-${document.id}`} message={error} />
            <DialogActions onCancel={() => setAction(null)} pending={pending}>
              <Button type="submit" pending={pending}>
                Save
              </Button>
            </DialogActions>
          </form>
        )}

        {action === "delete" && (
          <>
            <p className="mt-3 text-ink-muted">
              <span className="font-medium text-ink">{document.title}</span> will be deleted for you and
              everyone it&apos;s shared with. This can&apos;t be undone.
            </p>
            <ErrorText message={error} />
            <DialogActions onCancel={() => setAction(null)} pending={pending}>
              <Button variant="danger" pending={pending} onClick={() => run(() => deleteDocument(document.id))}>
                Delete
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </li>
  );
}

function IconButton({
  label,
  danger = false,
  onClick,
  children,
}: {
  label: string;
  danger?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={`flex size-9 items-center justify-center rounded-lg text-ink-subtle transition-colors focus-visible:outline-2 focus-visible:outline-accent ${
        danger ? "hover:bg-danger-soft hover:text-danger" : "hover:bg-paper hover:text-ink"
      }`}
    >
      {children}
    </button>
  );
}

function DialogActions({
  onCancel,
  pending,
  children,
}: {
  onCancel: () => void;
  pending: boolean;
  children: React.ReactNode;
}) {
  // Cancel comes first in the DOM so it gets initial focus: the safe default.
  return (
    <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
      <Button variant="secondary" onClick={onCancel} disabled={pending}>
        Cancel
      </Button>
      {children}
    </div>
  );
}

function ErrorText({ id, message }: { id?: string; message: string | null }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-2 text-sm text-danger">
      {message}
    </p>
  );
}
