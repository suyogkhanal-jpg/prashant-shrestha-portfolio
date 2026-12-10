# Prashant Shrestha Portfolio

A responsive React and Vite portfolio with a localStorage-backed content
manager. The site does not require Supabase, database credentials, or any
external data service to run.

## Run locally

Requirements: Node.js 20.19+ or 22.12+, and npm.

```sh
npm install
npm run dev
```

The public portfolio works without environment variables. Open `/admin/login`
and sign in with the default username `admin` and password `admin`. You can
override them with `VITE_ADMIN_USERNAME` and `VITE_ADMIN_PASSWORD`.

## Admin Panel and saved content

Open `/admin/login` and sign in with the configured credentials. The
Admin Panel supports profile details and media, experience, skills, projects,
education, certifications and achievements, social links, and contact
messages. Creates, edits, and deletes are written to localStorage and remain
after a page refresh on the same browser and site origin.

This is browser-local storage, not a shared database: edits are visible only in
the browser that made them. They do not update the portfolio for other visitors
or browsers, and clearing site data removes them. Browser storage limits also
apply.

The username/password check is client-side, and Vite `VITE_*` values are
included in browser JavaScript. This gate is for a local demo only; it is not
secure authentication and must not protect confidential content.

## Vercel

Deploy the Vite app normally; no Supabase or database environment variables are
needed. Default credentials are `admin` / `admin`; set
`VITE_ADMIN_USERNAME` and `VITE_ADMIN_PASSWORD` in Vercel to override them.
The static site still stores each visitor's edits in
that visitor's browser, not in Vercel or a shared database. The values used for
the client-side login are visible to site visitors.

## Future database integration

The portfolio and Admin Panel use service modules as a data boundary. The
Supabase schema in [`supabase/schema.sql`](./supabase/schema.sql) is retained
as a reference for a future server-backed provider, but the current app does
not import the Supabase SDK or make external database requests.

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
git commit -m "Use local storage for portfolio content"
git push origin main
```
