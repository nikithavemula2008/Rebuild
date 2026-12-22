# REBUILT

A campus community platform: clubs and recruitment, ideas with voting, project team-finding, event experiences, discussions, bookmarks and notifications.

React 19 · TypeScript · Vite · Tailwind 4 · Supabase (Postgres, Auth, Storage, Realtime)

## Two modes

| Mode | When | Data |
| --- | --- | --- |
| Demo | `VITE_SUPABASE_*` empty | Sample data in `localStorage` |
| Connected | `VITE_SUPABASE_*` set | Supabase is the source of truth |

## Quick start

```bash
npm install
cp .env.example .env     # optional: add your Supabase URL + anon key
npm run dev
```

## Backend setup (Supabase)

In the Supabase SQL editor, run in order:

1. `supabase/schema.sql`: base tables
2. `supabase/migrations/0002_backend_upgrade.sql`: votes, RSVPs, club applications, triggers, RLS, storage, search
3. `supabase/seed.sql`: clubs and events (optional; regenerate with `npx tsx scripts/generate-seed.ts > supabase/seed.sql`)

Then in **Authentication → Providers** keep e-mail enabled (and decide whether to require confirmation).
To make someone an admin or club lead, set `profiles.role` from the SQL editor (the API refuses role changes).
Make a club lead a core-team member with a `club_members` row where `is_core_team = true`.

### How it works

- `src/lib/api/remote.ts` loads everything on start / sign-in and writes changes back. The context
  diffs each state change and sends only what changed. If a write is rejected (for example by RLS)
  the user sees a toast and the state rolls back to the server's copy.
- Row Level Security is the real authorisation. The browser only holds the anon key.
- Notifications are created by database triggers (votes, comments, join requests and decisions,
  idea status, club application results) and arrive live through Realtime.
- Votes live in one `votes` table. Deleting a post cleans up its votes, comments and bookmarks.
- Attachments and avatars upload to Storage (`experience-attachments`, `avatars`) into a per-user folder.
- E-mail addresses are not readable by other users (column-level grant on `profiles`).
- `searchPosts()` in `src/lib/api/search.ts` calls the `search_posts` SQL function (trigram-indexed).

### Known limits

- The newest 500 rows per table are loaded; older content needs paging (not in the UI yet).
- A student can read their own application row, including a result before the club publishes it.
- Votes, comments and bookmarks reference posts without a foreign key (triggers keep them consistent).

## Tests

```bash
npm test          # unit tests (diff, mappers, sync planning)
npm run test:sql  # applies schema + migration + seed to a throw-away local Postgres and runs RLS tests
npm run lint      # oxlint
npm run build
```

## Front end

- Pages load on demand (`React.lazy`), so the first visit downloads only the landing page.
- Landing-page art is WebP; Inter and Caveat are self-hosted with `@fontsource`, so no Google Fonts request.
- Animations respect `prefers-reduced-motion`.
- `npm run build:preview` makes a copy in `dist/` that runs from any folder (relative paths, hash routing).

## Deploy

Vercel: import the repo, add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as environment variables.
`vercel.json` already rewrites all routes to `index.html`. In Supabase, add your deployed URL under
**Authentication → URL Configuration**.
