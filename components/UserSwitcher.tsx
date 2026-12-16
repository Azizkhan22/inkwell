"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";

import { Avatar } from "@/components/Avatar";
import { CheckIcon, ChevronDownIcon, SignOutIcon, SpinnerIcon } from "@/components/icons";
import { signInAs, signOut } from "@/lib/api-client";
import type { User } from "@/lib/types";

type UserSwitcherProps = {
  currentUser: User;
  users: User[];
};

/**
 * Header account menu: shows who is signed in, switches to another demo user
 * in one click (handy for the sharing demo), and signs out.
 *
 * Built as a disclosure (button + panel): Escape or a click outside closes it,
 * and focus returns to the button.
 */
export function UserSwitcher({ currentUser, users }: UserSwitcherProps) {
  const router = useRouter();
  const pathname = usePathname();
  const panelId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // The user we're switching to. The switch is finished once the server
  // re-renders with that user as `currentUser`, so no reset is needed.
  const [targetId, setTargetId] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  const switching = targetId !== null && targetId !== currentUser.id;
  const busy = switching || signingOut;

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  async function handleSwitch(user: User) {
    setError(null);
    setTargetId(user.id);

    const failure = await signInAs(user.id);
    if (failure) {
      setError(failure);
      setTargetId(null);
      return;
    }

    setOpen(false);
    // The new user may not have access to the current page, so go to the dashboard.
    if (pathname === "/") router.refresh();
    else router.push("/");
  }

  async function handleSignOut() {
    setError(null);
    setSigningOut(true);

    const failure = await signOut();
    if (failure) {
      setError(failure);
      setSigningOut(false);
      return;
    }
    router.replace("/login");
    router.refresh();
  }

  return (
    <div
      ref={containerRef}
      className="relative"
      onBlur={(event) => {
        // Close when keyboard focus leaves the menu entirely.
        if (open && !event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false);
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls={panelId}
        className="flex items-center gap-2 rounded-full py-1 pr-2 pl-1 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
      >
        <Avatar name={currentUser.name} seed={currentUser.id} size="sm" />
        <span className="max-w-32 truncate">
          <span className="sr-only">Account: </span>
          {currentUser.name}
        </span>
        {busy ? (
          <SpinnerIcon className="size-4 text-slate-500" />
        ) : (
          <ChevronDownIcon className={`size-4 text-slate-500 transition-transform ${open ? "rotate-180" : ""}`} />
        )}
      </button>

      <div
        id={panelId}
        hidden={!open}
        className="absolute right-0 z-20 mt-2 w-72 origin-top-right rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg ring-1 ring-black/5"
      >
        <div className="px-2.5 pt-1.5 pb-2.5">
          <p className="text-xs font-medium text-slate-500">Signed in as</p>
          <p className="truncate text-sm font-medium text-slate-900">{currentUser.email}</p>
        </div>

        <div className="border-t border-slate-100 pt-1.5">
          <p id={`${panelId}-label`} className="px-2.5 py-1 text-xs font-medium text-slate-500">
            Switch user
          </p>
          <ul role="list" aria-labelledby={`${panelId}-label`}>
            {users.map((user) => {
              const isCurrent = user.id === currentUser.id;
              const isTarget = switching && user.id === targetId;
              return (
                <li key={user.id}>
                  <button
                    type="button"
                    onClick={() => handleSwitch(user)}
                    disabled={isCurrent || busy}
                    aria-current={isCurrent ? "true" : undefined}
                    className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-default disabled:hover:bg-transparent"
                  >
                    <Avatar name={user.name} seed={user.id} size="sm" />
                    <span className="min-w-0 flex-1 truncate">
                      {user.name}
                      {isCurrent && <span className="sr-only"> (current)</span>}
                    </span>
                    {isCurrent && <CheckIcon className="size-4 text-indigo-600" />}
                    {isTarget && <SpinnerIcon className="size-4 text-indigo-600" />}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="mt-1.5 border-t border-slate-100 pt-1.5">
          <button
            type="button"
            onClick={handleSignOut}
            disabled={busy}
            className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span className="flex size-7 items-center justify-center">
              {signingOut ? <SpinnerIcon className="size-4" /> : <SignOutIcon className="size-4" />}
            </span>
            Sign out
          </button>
        </div>

        {error && (
          <p role="alert" className="mx-1 mt-1.5 mb-1 rounded-lg bg-red-50 px-2.5 py-2 text-sm text-red-700">
            {error}
          </p>
        )}
      </div>

      <p role="status" className="sr-only">
        {switching ? "Switching user…" : signingOut ? "Signing out…" : ""}
      </p>
    </div>
  );
}
