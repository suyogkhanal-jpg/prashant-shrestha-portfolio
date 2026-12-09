# Prashant Shrestha Portfolio

A responsive React and Vite portfolio with a browser-local content manager.
It runs without Supabase credentials; the service layer can be switched to
Supabase later.

## Run locally

Requirements: Node.js 20.19+ or 22.12+, and npm.

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. No `.env` file or external service is
required.

## Local demo mode

Local mode is the default when `VITE_DATA_PROVIDER` is unset, including Vercel
production builds. The initial content
includes the profile and experience details supplied for Prashant. Sample
skills, projects, education, and certification records are clearly identified
as examples and can be edited or deleted from the admin dashboard.

Open `/admin/login` and choose **Open local admin dashboard**. The dashboard
can edit the profile, manage experience, skills, projects, education,
certifications/training/achievements, social links, and review contact
messages. The public contact form saves messages in the same browser.

Portfolio data is stored in this browser's `localStorage`; the demo sign-in
uses `sessionStorage`. Clearing site data removes saved edits. This mode is
for development and per-browser demonstrations: browser storage is not a
database, and the demo sign-in is not server-side security. Do not deploy
`VITE_DATA_PROVIDER=local` as a protected admin system or collect real
confidential messages with it. Local mode stores edits and messages only in
the current visitor's browser, so they are not shared across visitors or
devices. If Vercel has `VITE_DATA_PROVIDER=supabase` configured, change it to
`local` (or remove it) and redeploy to match the local demo.

## Connect Supabase later

The UI uses service modules rather than querying Supabase directly from
components. Existing Supabase data/auth services and the schema are retained.
To use the shared, protected Supabase backend in production, set the following environment
variables in Vercel under **Project Settings > Environment Variables**:

```env
VITE_DATA_PROVIDER=supabase
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

Redeploy after changing environment variables. For local Supabase development,
add the same values to `.env.local`. Apply
[`supabase/schema.sql`](./supabase/schema.sql), create the owner Auth user,
and allowlist its UUID in `public.admin_users` as described below. Never put a
service-role key in the frontend.

Vercel's [`vercel.json`](./vercel.json) rewrites client-side routes to the Vite
entry point, so direct navigation and refreshes on `/admin`, `/admin/login`,
and nested admin routes load the React Router app. Local mode requires no
deployment credentials. Supabase mode requires valid production credentials
and an authorized user to sign in.

The current Supabase schema retains row-level security for published public
content, admin-only writes, contact-message submission, and private storage.
Social links are read from a public `settings` row with `setting_key` set to
`social_links` and `setting_value` shaped like
`[{"label":"Website","url":"https://example.com"}]`.
Local profile/CV and project-image uploads use browser data storage; the admin
upload UI is not yet connected to Supabase Storage.

### Supabase admin setup

1. Create a Supabase project and run `supabase/schema.sql` in its SQL Editor.
2. Disable public sign-ups and create or invite the owner account through the
   Supabase dashboard.
3. Find the user's UUID in Authentication > Users, then add it using the SQL
   Editor as the project owner:

   ```sql
   insert into public.admin_users (user_id)
   values ('<AUTH_USER_UUID>');
   ```

4. Configure the environment variables above and restart Vite. Supabase
   Authentication verifies admin membership through `is_admin()`; RLS policies
   remain authoritative.

Supabase Storage buckets are private. Public reads are allowed only for media
referenced by published records; only authorized admins can manage files.

## Structure

```text
src/
  admin/       Admin pages and field definitions
  components/  Reusable UI components
  contexts/    Shared React context
  hooks/       Data-loading hooks
  lib/         Supabase client
  pages/       Public portfolio page
  services/    Local storage and Supabase data/auth services
  utils/       Shared validation helpers
  App.jsx
  index.css
  main.jsx
supabase/
  schema.sql
```

## Build and preview

```sh
npm run build
npm run preview
```

## Git workflow

Review and stage only the intended changes before committing. Push only when
you are ready:

```sh
git add .
git commit -m "Add local portfolio demo mode"
git push origin main
```
