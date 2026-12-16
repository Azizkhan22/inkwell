"use client";

import { useEffect, useId, useState } from "react";

import { Avatar } from "@/components/Avatar";
import { Button } from "@/components/Button";
import { Dialog } from "@/components/Dialog";
import { addShare, listShares, removeShare } from "@/lib/api-client";
import type { User } from "@/lib/types";

type ShareDialogProps = {
  documentId: string;
  owner: User;
  /** Every user, used to suggest emails. */
  users: User[];
  open: boolean;
  onClose: () => void;
};

export function ShareDialog({ open, onClose, ...rest }: ShareDialogProps) {
  return (
    <Dialog open={open} onClose={onClose} title="Share document">
      <ShareContent onClose={onClose} {...rest} />
    </Dialog>
  );
}

/** Mounted only while the dialog is open, so it loads fresh data each time. */
function ShareContent({ documentId, owner, users, onClose }: Omit<ShareDialogProps, "open">) {
  const listId = useId();
  const [shares, setShares] = useState<User[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [adding, setAdding] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    listShares(documentId).then((result) => {
      if (cancelled) return;
      if (result.ok) setShares(result.data.users);
      else setLoadError(result.error);
    });
    return () => {
      cancelled = true;
    };
  }, [documentId]);

  const suggestions = users.filter((user) => user.id !== owner.id && !shares?.some((s) => s.id === user.id));

  async function handleAdd(event: React.FormEvent) {
    event.preventDefault();
    if (!email.trim()) return setError("Enter an email address.");
    setError(null);
    setAdding(true);
    const result = await addShare(documentId, email);
    setAdding(false);
    if (!result.ok) return setError(result.error);
    setShares((current) => [...(current ?? []), result.data.user]);
    setEmail("");
  }

  async function handleRemove(user: User) {
    setError(null);
    setRemovingId(user.id);
    const result = await removeShare(documentId, user.id);
    setRemovingId(null);
    if (!result.ok) return setError(result.error);
    setShares((current) => current?.filter((s) => s.id !== user.id) ?? null);
  }

  return (
    <>
      <p className="mt-2 text-sm text-ink-muted">People you add can view and edit this document.</p>

      <form onSubmit={handleAdd} noValidate className="mt-5">
        <label htmlFor={`${listId}-email`} className="text-sm font-medium text-ink">
          Add by email
        </label>
        <div className="mt-1.5 flex gap-2">
          <input
            id={`${listId}-email`}
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            list={listId}
            placeholder="bob@ajaia.test"
            autoComplete="off"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${listId}-error` : undefined}
            className="h-10 min-w-0 flex-1 rounded-lg border border-line-strong bg-surface px-3 text-ink placeholder:text-ink-subtle focus:border-accent focus:outline-2 focus:outline-accent/25"
          />
          <datalist id={listId}>
            {suggestions.map((user) => (
              <option key={user.id} value={user.email}>
                {user.name}
              </option>
            ))}
          </datalist>
          <Button type="submit" pending={adding}>
            Add
          </Button>
        </div>
        {error && (
          <p id={`${listId}-error`} role="alert" className="mt-2 text-sm text-danger">
            {error}
          </p>
        )}
      </form>

      <h3 className="mt-6 text-sm font-medium text-ink">People with access</h3>
      <ul role="list" className="mt-2 divide-y divide-line rounded-xl border border-line">
        <PersonRow user={owner} note="Owner" />
        {shares?.map((user) => (
          <PersonRow key={user.id} user={user}>
            <button
              type="button"
              onClick={() => handleRemove(user)}
              disabled={removingId === user.id}
              aria-label={`Remove ${user.name}`}
              className="rounded-md px-2 py-1 text-sm font-medium text-danger transition-colors hover:bg-danger-soft focus-visible:outline-2 focus-visible:outline-danger disabled:opacity-50"
            >
              {removingId === user.id ? "Removing…" : "Remove"}
            </button>
          </PersonRow>
        ))}
      </ul>
      {shares === null && !loadError && <p className="mt-2 text-sm text-ink-muted">Loading…</p>}
      {loadError && (
        <p role="alert" className="mt-2 text-sm text-danger">
          {loadError}
        </p>
      )}
      {shares?.length === 0 && <p className="mt-2 text-sm text-ink-muted">Only you can see this document so far.</p>}

      <div className="mt-6 flex justify-end">
        <Button variant="secondary" onClick={onClose}>
          Done
        </Button>
      </div>
    </>
  );
}

function PersonRow({ user, note, children }: { user: User; note?: string; children?: React.ReactNode }) {
  return (
    <li className="flex items-center gap-3 px-3 py-2.5">
      <Avatar name={user.name} seed={user.id} size="sm" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-ink">{user.name}</p>
        <p className="truncate text-xs text-ink-muted">{user.email}</p>
      </div>
      {note && <span className="text-xs text-ink-muted">{note}</span>}
      {children}
    </li>
  );
}
