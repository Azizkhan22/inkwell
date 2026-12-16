# Submission notes

## What was built

Inkwell is a small collaborative document editor: rich-text editing with autosave, a dashboard
with "My documents" and "Shared with me", file import (`.txt`, `.md`, `.docx`), and sharing by
email, all persisted in Supabase Postgres. See [README.md](README.md) for setup and design decisions.

| Step | Commit scope |
|---|---|
| 1 | Next.js scaffold, Supabase schema + seed, mock login |
| 2 | Documents API, access rules (`lib/access.ts`), dashboard |
| 3 | Tiptap editor, toolbar, autosave |
| 4 | Sharing API, share dialog, owned/shared sections |
| 5 | File import |
| 6 | Vitest suite (47 tests) |
| 7 | Documentation |

## Run it

See "Getting started" in the README. Summary: run `supabase/schema.sql` then `supabase/seed.sql`
in a Supabase project, copy `.env.example` to `.env.local`, `npm install`, `npm run dev`.

## Deliberate scope cuts

- **Mock authentication.** Pick-a-user sign-in, not secure; stated on the login page and in the README.
- **No real-time collaboration.** Last write wins; the biggest piece of complexity for the smallest payoff in a short timebox.
- **One access level.** Shared means can edit; viewer/editor roles are the first next step.
- No comments, version history, images, tables, or stored attachments.

## How AI was used

I used Claude Code as the main implementer, guided by a written plan ([ARCHITECTURE.md](ARCHITECTURE.md)).

- **Delegated:** scaffolding, SQL schema, API routes, React components, the unit tests, and the docs, one plan step at a time.
- **Directed by me:** the architecture and scope cuts, the "humane, not generic" visual direction (warm paper palette, serif headings), and the rule to keep code simple rather than over-engineered.
- **Verified:** each early step was run against a real Supabase project (API requests and a scripted browser session) before moving on. Those scripts were throwaway and are not in the repo; the saved, repeatable checks are the Vitest suite plus `npm run typecheck`, `npm run lint` and `npm run build`.
- **Caught along the way:** a build-time prerender failure, an ambiguous Supabase relationship, a PostCSS advisory pinned by Next 15 (overridden), and a test-cleanup script that was too broad (fixed).

## What I'd review first

1. `lib/access.ts` and the routes under `app/api/documents/`: every permission decision is there.
2. `supabase/schema.sql`: RLS is deny-by-default and the app relies on the service-role key staying server-side.
3. `lib/import.ts`: untrusted file input; raw HTML in Markdown is escaped, and Tiptap's schema re-sanitizes on load.

## Not included

- A recorded video walkthrough.
- A live deployment link: deploying needs a Vercel account connected to the repository. The README lists the steps.
