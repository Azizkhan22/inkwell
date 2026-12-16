import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { LogoIcon } from "@/components/icons";
import { LoginForm } from "@/components/LoginForm";
import { APP_NAME } from "@/lib/config";
import { getCurrentUser } from "@/lib/session";
import { safeRedirectPath } from "@/lib/session-cookie";
import { listUsers } from "@/lib/users";

export const metadata: Metadata = {
  title: "Sign in",
};

type LoginPageProps = {
  searchParams: Promise<{ next?: string | string[] }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { next } = await searchParams;
  const nextPath = safeRedirectPath(typeof next === "string" ? next : undefined);

  // Already signed in: skip the picker.
  if (await getCurrentUser()) redirect(nextPath);

  const users = await listUsers();

  return (
    <main id="main" className="flex min-h-dvh items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center text-center">
          <span className="flex size-11 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
            <LogoIcon className="size-6" />
          </span>
          <h1 className="mt-4 text-2xl font-semibold tracking-tight text-slate-900">
            Sign in to {APP_NAME}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">Choose a demo account to continue.</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          {users.length > 0 ? (
            <LoginForm users={users} next={nextPath} />
          ) : (
            <div className="px-2 py-6 text-center">
              <p className="font-medium text-slate-900">No demo accounts yet</p>
              <p className="mt-1 text-sm text-slate-600">
                Run <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-xs">supabase/seed.sql</code>{" "}
                in your Supabase project, then reload this page.
              </p>
            </div>
          )}
        </div>

        <p className="mt-6 text-center text-xs leading-relaxed text-slate-500">
          Demo sign-in: there are no passwords, and anyone can pick any account.
          This is intentionally not secure.
        </p>
      </div>
    </main>
  );
}
