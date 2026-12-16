# Inkwell — Architecture Plan

A lightweight collaborative document editor. Timebox: 4–6 hours.
Goal: a small, solid product slice — create/edit rich-text docs, import files, share with other users, everything persisted and deployed.

---

## 1. Tech stack

| Layer | Choice | Why |
|---|---|---|
| Framework | **Next.js 15 (App Router) + TypeScript** | Frontend + API in one repo, one deploy |
| Styling | **Tailwind CSS** | Fast, clean UI without a design system |
| Editor | **Tiptap** (StarterKit + Underline) | Headless, ProseMirror-based, gives bold/italic/underline/headings/lists out of the box |
| Database | **Supabase Postgres** (free tier) | Real hosted DB, free, works with Vercel |
| DB access | `@supabase/supabase-js` **server-side only** (service role key) | All access checks happen in our API code, one place |
| Validation | **Zod** | Request validation with clear error messages |
| File import | `mammoth` (.docx → HTML), `marked` (.md → HTML) | Small, reliable libraries |
| Tests | **Vitest** | Fast, zero-config with TS |
| Deploy | **Vercel** (app) + Supabase (DB) | Both free, no cost for reviewers |

---

## 2. Data model

```sql
users (
  id          uuid primary key default gen_random_uuid(),
  email       text unique not null,
  name        text not null
)

documents (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null references users(id) on delete cascade,
  title       text not null default 'Untitled document',
  content     text not null default '',      -- Tiptap HTML
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
)

document_shares (
  document_id uuid references documents(id) on delete cascade,
  user_id     uuid references users(id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (document_id, user_id)
)
```

**Content format: HTML.** Tiptap reads and writes HTML, and imported files convert to HTML naturally. When HTML is loaded into the editor, Tiptap's schema drops any unsupported tags, which acts as a sanitizer.
Tradeoff: Tiptap JSON is more structured, but storing HTML keeps the import path much simpler.

---

## 3. Auth (mocked, intentionally)

- 3 seeded users: **Alice, Bob, Carol** (`alice@ajaia.test`, etc.).
- Login page = pick a user → server sets an httpOnly cookie `uid`.
- A user switcher in the header makes the sharing demo quick.
- **Stated clearly in the README:** this is not secure auth. It's a scope cut. A real app would use Supabase Auth or OAuth.

---

## 4. Access rules (the core logic)

All in one pure module `lib/access.ts`, so it's easy to test:

| Action | Owner | Shared user | Others |
|---|---|---|---|
| View document | ✅ | ✅ | ❌ (404) |
| Edit title/content | ✅ | ✅ | ❌ |
| Share / unshare | ✅ | ❌ | ❌ |
| Delete | ✅ | ❌ | ❌ |

- Unknown or forbidden docs return **404** (don't leak which doc IDs exist).
- Checks run in **every API route**, never only in the UI.

---

## 5. API routes

| Method | Route | Purpose |
|---|---|---|
| POST | `/api/login` | Set user cookie |
| GET | `/api/users` | List users (for share picker) |
| GET | `/api/documents` | `{ owned: [...], shared: [...] }` |
| POST | `/api/documents` | Create empty doc |
| GET | `/api/documents/[id]` | Get doc (if allowed) |
| PATCH | `/api/documents/[id]` | Update title and/or content |
| DELETE | `/api/documents/[id]` | Delete (owner only) |
| POST | `/api/documents/import` | Upload file → new doc |
| GET | `/api/documents/[id]/shares` | List who has access |
| POST | `/api/documents/[id]/shares` | Share by email (owner only) |
| DELETE | `/api/documents/[id]/shares/[userId]` | Remove access (owner only) |

**Validation (Zod):**
- Title: 1–200 chars, trimmed.
- Content: max ~500 KB.
- Share: email must belong to an existing user; can't share with yourself; duplicate share returns a friendly message.
- Import: only `.txt`, `.md`, `.docx`; max 2 MB; empty files rejected.

---

## 6. Pages

| Route | What it shows |
|---|---|
| `/login` | Pick a seeded user |
| `/` | Dashboard: **"My documents"** and **"Shared with me"** sections, "New document" button, "Import file" button |
| `/docs/[id]` | Editor: editable title, toolbar, content, autosave status, Share button (owner only), "Shared by X" badge for non-owners |

**Editor details:**
- Toolbar: Bold, Italic, Underline, H1, H2, Bullet list, Numbered list, Undo/Redo.
- **Autosave:** debounced ~1s after typing stops → PATCH. Status shows "Saving…" / "Saved" / "Error – retry".
- Last write wins (no real-time merge — intentional cut).

---

## 7. File import

1. User picks a file (UI says: *"Supported: .txt, .md, .docx — max 2 MB"*).
2. Server checks extension + size.
3. Convert to HTML:
   - `.txt` → escape HTML, each line → `<p>`
   - `.md` → `marked`
   - `.docx` → `mammoth.convertToHtml`
4. Create a new doc owned by the user. Title = filename without extension.
5. Redirect to the editor.

Converters live in `lib/import.ts` as pure functions (testable).

---

## 8. Folder structure

```
app/
  login/page.tsx
  page.tsx                      # dashboard
  docs/[id]/page.tsx            # editor page
  api/...                       # routes from section 5
components/
  Editor.tsx  Toolbar.tsx  ShareDialog.tsx  ImportButton.tsx  UserSwitcher.tsx
lib/
  db.ts          # supabase server client
  session.ts     # read current user from cookie
  access.ts      # canView / canEdit / canShare  (pure)
  import.ts      # txt/md/docx → html          (pure)
  validation.ts  # zod schemas
supabase/
  schema.sql  seed.sql
tests/
  access.test.ts  import.test.ts  validation.test.ts
```

---

## 9. Tests (Vitest)

- **access.test.ts** — owner can do everything; shared user can view/edit but not share/delete; stranger can do nothing.
- **import.test.ts** — .txt line breaks become paragraphs; .md headings/lists convert; .docx fixture converts; unsupported type throws.
- **validation.test.ts** — empty title rejected; sharing with self rejected; oversized content rejected.

---

## 10. Deployment

1. Create Supabase project → run `schema.sql` then `seed.sql`.
2. Push repo to GitHub → import into Vercel.
3. Env vars: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (server only, never exposed to the browser).
4. Smoke test on the live URL: Alice creates + shares → switch to Bob → sees it under "Shared with me".

---

## 11. Build order (≈5 hours)

| # | Step | Time |
|---|---|---|
| 1 | Scaffold Next.js, Tailwind, Supabase schema + seed, mock login | 45 min |
| 2 | Documents API + dashboard (create, list, rename, delete) | 45 min |
| 3 | Tiptap editor + toolbar + autosave | 60 min |
| 4 | Sharing API + share dialog + owned/shared sections | 45 min |
| 5 | File import | 30 min |
| 6 | Tests + validation/error polish | 30 min |
| 7 | Deploy + README, AI workflow note, SUBMISSION.md | 30 min |
| — | Video | 15 min |

---

## 12. Deliberate scope cuts

- **No real-time collaboration** (no CRDT/Yjs) — last write wins. Biggest complexity, smallest payoff in the timebox.
- **No real auth** — seeded users + cookie.
- **Single access level** (shared = can edit). Viewer/editor roles listed as next step.
- **No comments, version history, images, or tables.**
- **Import only** (no attachments stored on docs) — avoids file storage setup.

## 13. Next 2–4 hours (if continued)

1. Viewer vs editor roles.
2. Export to Markdown/PDF.
3. Simple version history (snapshot on save).
4. Real auth via Supabase Auth.
5. Presence indicator ("Bob is viewing").
