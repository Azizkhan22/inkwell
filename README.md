# Inkwell

A lightweight document editor for small teams: write rich-text documents, import
existing files, and share them with colleagues. Everything is saved to a real database.

**Stack:** Next.js 15 (App Router) · TypeScript · Tailwind CSS · Tiptap · Supabase Postgres · Zod · Vitest

## What you can do

- **Write** with a rich-text editor: bold, italic, underline, two heading levels, bulleted and numbered lists, undo/redo.
- **Autosave**: changes save about a second after you stop typing, with a clear Saving / Saved / "Couldn't save · Retry" status. `Ctrl/⌘+S` saves immediately.
- **Manage documents** from a dashboard: create, rename, delete, and see "My documents" and "Shared with me" separately.
- **Import** `.txt`, `.md` and `.docx` files (up to 2 MB) as new documents.
- **Share** a document by email. Collaborators can view and edit it; only the owner can share or delete.

## ⚠️ Authentication is mocked on purpose

There are no passwords. The sign-in page lists three seeded users (Alice, Bob, Carol);
picking one sets an httpOnly `uid` cookie holding that user's id. **Anyone can sign in as
anyone. This is not secure.** It's a deliberate scope cut so the sharing flow is quick to
demo; a real deployment would use Supabase Auth or an OAuth provider.

## Getting started

Requirements: Node.js 18.18+ (20 or 22 recommended) and a free [Supabase](https://supabase.com) project.

1. **Create the database.** In the Supabase dashboard open **SQL Editor** and run
   [`supabase/schema.sql`](supabase/schema.sql), then [`supabase/seed.sql`](supabase/seed.sql).
   Both are safe to re-run.
2. **Configure.** Copy `.env.example` to `.env.local` and fill in:
   - `SUPABASE_URL`: your project URL (Project Settings → API)
   - `SUPABASE_SERVICE_ROLE_KEY`: the **secret** key (`sb_secret_…`) or the legacy `service_role` key.
     Not the publishable/anon key, and not an account token (`sbp_…`).

   Both are server-only: never prefix them with `NEXT_PUBLIC_`.
3. **Run.**
   ```bash
   npm install
   npm run dev
   ```
   Open http://localhost:3000.

### Try the sharing demo

1. Sign in as **Alice**, create a document, and click **Share**.
2. Add `bob@ajaia.test`.
3. Open the avatar menu → switch to **Bob**. The document is under **Shared with me**; Bob can edit it but can't share or delete it.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Dev server (Turbopack) |
| `npm run build` / `npm start` | Production build / serve it |
| `npm test` | Unit tests (Vitest) |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript, no emit |

## How it works

### Access rules

All permission logic lives in one pure module, [`lib/access.ts`](lib/access.ts), and is checked in
**every API route** (never only in the UI).

| Action | Owner | Shared user | Others |
|---|---|---|---|
| View document | ✅ | ✅ | ❌ (404) |
| Edit title/content | ✅ | ✅ | ❌ |
| Share / unshare | ✅ | ❌ (403) | ❌ |
| Delete | ✅ | ❌ (403) | ❌ |

Documents you can't view return **404**, so ids can't be probed.

### API

| Method | Route | Purpose |
|---|---|---|
| POST | `/api/login`, `/api/logout` | Set / clear the user cookie |
| GET | `/api/users` | List users (share picker) |
| GET, POST | `/api/documents` | List `{ owned, shared }` / create |
| GET, PATCH, DELETE | `/api/documents/:id` | Read / update title and content / delete (owner) |
| POST | `/api/documents/import` | Upload a file → new document |
| GET, POST | `/api/documents/:id/shares` | List / add access by email (owner) |
| DELETE | `/api/documents/:id/shares/:userId` | Remove access (owner) |

Requests are validated with Zod: titles 1–200 characters, content up to 500 KB, imports
`.txt`/`.md`/`.docx` up to 2 MB, no empty files, and sharing rejects unknown emails, yourself,
and duplicates with a clear message. Errors always look like `{ "error": "…" }`.

### Design decisions

- **Content is stored as HTML.** Tiptap reads and writes HTML and imported files convert to it
  naturally. When HTML is loaded into the editor, Tiptap's schema drops anything it doesn't
  support, which acts as a sanitizer. Tiptap JSON would be more structured but makes import harder.
- **The browser never talks to Supabase.** All database access happens on the server with the
  service-role key (`lib/db.ts`, guarded by `server-only`). Row Level Security is on with no
  policies, so the public anon key can read and write nothing.
- **Last write wins.** If two people edit at once, the later save replaces the earlier one.
- **Autosave** sends one request at a time; edits made during a save are sent right after, and unsaved
  edits are flushed when you navigate away inside the app.

### Project layout

```
app/                 pages (/login, /, /docs/[id]) and API routes
components/          Editor, Toolbar, ShareDialog, ImportButton, UserSwitcher, ...
lib/                 access.ts (rules) · import.ts (converters) · validation.ts (Zod) · db/session helpers
supabase/            schema.sql, seed.sql
tests/               access, validation, import, redirect tests
```

## Tests

`npm test` runs 47 unit tests for the parts where mistakes would matter most: the access
rules, request validation, the file converters (including a `.docx` built in memory), and
open-redirect protection. They need no database.

## Deploying (Vercel + Supabase)

1. Create the Supabase project and run `schema.sql` then `seed.sql`.
2. Push this repo to GitHub and import it into Vercel.
3. Set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in Vercel's environment variables (server-side only).
4. Pick the Vercel region closest to your Supabase region: every action makes several database round trips.
5. Smoke test: Alice creates and shares a document → switch to Bob → it appears under "Shared with me".

## Scope cuts

No real-time collaboration (last write wins), no real authentication, a single access level
(shared = can edit), no comments, version history, images or tables, and no stored attachments
(files are converted on import and not kept). Next steps would be viewer/editor roles, export to
Markdown/PDF, version history, Supabase Auth and presence ("Bob is viewing").

## How AI was used

This project was built with Claude Code working from [`ARCHITECTURE.md`](ARCHITECTURE.md), one
build step at a time, with every step committed separately. See [`SUBMISSION.md`](SUBMISSION.md)
for what was delegated, what was verified by hand, and what I'd review first.

## License

[MIT](LICENSE)
