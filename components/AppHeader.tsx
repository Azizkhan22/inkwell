import Link from "next/link";

import { LogoIcon } from "@/components/icons";
import { UserSwitcher } from "@/components/UserSwitcher";
import { APP_NAME } from "@/lib/config";
import type { User } from "@/lib/types";

type AppHeaderProps = {
  currentUser: User;
  users: User[];
};

export function AppHeader({ currentUser, users }: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
      <a
        href="#main"
        className="sr-only rounded-md bg-indigo-600 px-3 py-2 text-sm font-medium text-white focus:not-sr-only focus:absolute focus:top-2 focus:left-2"
      >
        Skip to content
      </a>
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2 rounded-md font-semibold tracking-tight text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-600"
        >
          <span className="flex size-7 items-center justify-center rounded-lg bg-indigo-600 text-white">
            <LogoIcon className="size-4" />
          </span>
          {APP_NAME}
        </Link>
        <UserSwitcher currentUser={currentUser} users={users} />
      </div>
    </header>
  );
}
