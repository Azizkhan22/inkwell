"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Avatar } from "@/components/Avatar";
import { ChevronRightIcon, SpinnerIcon } from "@/components/icons";
import { signInAs } from "@/lib/api-client";
import type { User } from "@/lib/types";

type LoginFormProps = {
  users: User[];
  /** Already-validated same-site path to open after signing in. */
  next: string;
};

export function LoginForm({ users, next }: LoginFormProps) {
  const router = useRouter();
  const [pendingUser, setPendingUser] = useState<User | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleChoose(user: User) {
    setError(null);
    setPendingUser(user);

    const failure = await signInAs(user.id);
    if (failure) {
      setError(failure);
      setPendingUser(null);
      return;
    }
    // Keep the pending state until the next page replaces this one.
    router.replace(next);
  }

  return (
    <div>
      <ul role="list" aria-label="Demo accounts" className="space-y-2">
        {users.map((user) => {
          const isPending = pendingUser?.id === user.id;
          return (
            <li key={user.id}>
              <button
                type="button"
                onClick={() => handleChoose(user)}
                disabled={pendingUser !== null}
                aria-describedby={`user-${user.id}-email`}
                className="group flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-3 text-left transition-colors hover:border-indigo-300 hover:bg-indigo-50/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:border-slate-200 disabled:hover:bg-white"
              >
                <Avatar name={user.name} seed={user.id} />
                <span className="min-w-0 flex-1">
                  <span className="block font-medium text-slate-900">{user.name}</span>
                  <span id={`user-${user.id}-email`} className="block truncate text-sm text-slate-500">
                    {user.email}
                  </span>
                </span>
                {isPending ? (
                  <SpinnerIcon className="size-5 text-indigo-600" />
                ) : (
                  <ChevronRightIcon className="size-5 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-indigo-600 group-disabled:translate-x-0" />
                )}
              </button>
            </li>
          );
        })}
      </ul>

      {/* Announces progress to screen readers; visually the spinner shows it. */}
      <p role="status" className="sr-only">
        {pendingUser ? `Signing in as ${pendingUser.name}…` : ""}
      </p>

      {error && (
        <p role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
