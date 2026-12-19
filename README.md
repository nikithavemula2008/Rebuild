# REBUILT

**Reimagine. Reconnect. Rebuild.** A campus community where students:

- **propose ideas** for clubs and campus life, vote on them and track their status
- **build project teams**: post a project, list open roles, review join requests
- **share event experiences**: what they learned at hackathons, workshops and fests
- **discuss**: questions, opportunities and club activities
- **join clubs**: browse chapters, RSVP to events, apply, and run recruitment (shortlist → interview → result)

Built with React 19, TypeScript, Vite, Tailwind CSS 4 and Supabase.

## Two ways to run it

| Mode | When | Data |
|---|---|---|
| **Demo** | No Supabase keys in `.env.local` | Sample students, clubs and posts, saved only in your browser. Use the *Instant Demo Student Login* buttons on `/login`. |
| **Live** | Supabase keys set | Real accounts with email + password. Everyone sees the same posts, votes, comments and clubs. |

## Quick start (demo mode)

```bash
npm install
npm run dev
```

Open http://localhost:5173.

## Going live with Supabase

1. Create a free project at [supabase.com](https://supabase.com).
2. In **SQL Editor**, run [`supabase/schema.sql`](supabase/schema.sql), then [`supabase/seed.sql`](supabase/seed.sql) (starter clubs and events).
3. Copy `.env.example` to `.env.local` and fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (Project Settings → API).
4. In **Authentication → URL Configuration**, set the Site URL to your deployed address so confirmation emails link back correctly.
5. Make your first club lead (in the SQL editor):

   ```sql
   update public.profiles set role = 'club_lead' where email = 'you@college.edu';
   insert into public.club_members (club_id, user_id, member_role, is_core_team)
   select c.id, p.id, 'President', true
   from public.clubs c, public.profiles p
   where c.slug = 'acm-coding-chapter' and p.email = 'you@college.edu';
   ```

### What the database enforces

Row Level Security is on for every table:

- students can edit only their own profile, posts, comments, votes, bookmarks and RSVPs
- `profiles.role` can't be changed from the app, so nobody can promote themselves
- only a club lead or the idea's club core team can change an idea's status (authors can't mark their own idea Approved or Implemented)
- only the club's core team can move an application through recruitment; students can only accept or decline a published offer
- notifications for other people go through the `notify()` function

Known limits:

- Profile emails are readable by signed-in and anonymous visitors, as in the original app.
- A student can read a saved-but-unpublished decision on their own application through the API.
- Images are resized in the browser and stored inline. For heavy use, move them to Supabase Storage.

## Deploy

The app is a static site. Both SPA rewrite files are included:

- **Vercel**: `vercel.json`
- **Netlify / Cloudflare Pages**: `public/_redirects`

Build command `npm run build`, output folder `dist`. Add the two `VITE_SUPABASE_*` variables in the host's settings for live mode.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Type-check and build to `dist/` |
| `npm run build:preview` | Build a copy that works from any folder (hash URLs), for static previews |
| `npm run lint` | Lint with Oxlint |
| `npm test` | Run unit tests (Vitest) |

## Project layout

```
src/
  pages/            one file per route (loaded on demand)
  components/       UI, layout, forms, club recruitment
  context/
    CampusContext.tsx   CampusProvider: state, Supabase session, shared helpers
    actions/            one hook per feature: auth, ideas, projects, experiences,
                        discussions, comments, clubs, notifications
    store.ts            state shape, demo data, helpers shared by the hooks
    campus-context.ts   context type and the useCampus() hook pages use
  lib/supabase.ts   loads the Supabase library only when keys are set
  lib/remote.ts     Supabase reads and writes
  lib/image.ts      in-browser image resizing for uploads
  lib/demoAuth.ts   password check for demo mode
  data/mockData.ts  sample data for demo mode
supabase/
  schema.sql        tables, policies, triggers
  seed.sql          starter clubs and events
```
