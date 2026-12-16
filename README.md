# Inkwell

A lightweight collaborative document editor: create and edit rich-text documents,
import files, and share them with other users. See [ARCHITECTURE.md](ARCHITECTURE.md)
for the full plan and scope.

**Stack:** Next.js 15 (App Router) · TypeScript · Tailwind CSS · Supabase Postgres · Zod

## Status

Steps 1–3 of the build plan are done: project scaffold, database schema and seed data,
mock sign-in with a user switcher, and the documents API with a dashboard (create,
list, rename, delete), and the rich-text editor with toolbar and autosave. Sharing
and file import come next.

## ⚠️ Authentication is mocked on purpose

There are no passwords. The sign-in page lists three seeded users
(Alice, Bob, Carol); picking one sets an httpOnly `uid` cookie holding that
user's id. **Anyone can sign in as anyone. This is not secure** and is a
deliberate scope cut for the demo. A real deployment would use Supabase Auth
or an OAuth provider.

## Getting started

Requirements: Node.js 18.18+ (20 or 22 recommended) and a free
[Supabase](https://supabase.com) project.

1. **Create the database.** In the Supabase dashboard, open **SQL Editor** and run
   [`supabase/schema.sql`](supabase/schema.sql), then
   [`supabase/seed.sql`](supabase/seed.sql). Both scripts are safe to re-run.
2. **Configure environment variables.**
   ```bash
   cp .env.example .env.local
   ```
   Fill in `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` from
   **Project Settings → API**. These are server-only; never prefix them with `NEXT_PUBLIC_`.
3. **Install and run.**
   ```bash
   npm install
   npm run dev
   ```
   Open http://localhost:3000. You'll be sent to `/login`.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server (Turbopack) |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript, no emit |

## Security model

- The browser never talks to Supabase. All database access runs on the server
  with the service-role key ([`lib/db.ts`](lib/db.ts), guarded by `server-only`).
- Row Level Security is enabled with no policies, so the public anon key
  can't read or write anything.
- Every API route checks permissions on the server ([`lib/access.ts`](lib/access.ts)).
  Documents you can't view return 404, so their ids don't leak.

## License

[MIT](LICENSE)
