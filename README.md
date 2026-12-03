# teach'u

teach'u is a peer-tutoring (bimbel) website, built for an Indonesian college group project: students learn from tutors their own age.

Built with Vite, React, TypeScript, Tailwind CSS v4 and React Router. Supabase is the planned backend.

## Run it locally

```bash
npm install
cp .env.example .env.local   # then fill in the Supabase values
npm run dev
```

Other scripts: `npm run build`, `npm run lint`, `npm run preview`.

## Supabase setup (once)

1. Create a project at supabase.com. In **Project Settings → API**, copy the Project URL and the publishable key into `.env.local` as `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` (and into Netlify's environment variables).
2. In **SQL Editor**, run `supabase/migrations/001_init.sql`, which creates the tables, RLS, storage buckets and sign-up trigger.
3. Optional demo data: open `supabase/seed.sql` in the SQL Editor, change `demo_password` there (not in the repo), and run it.
4. In **Authentication → Sign In / Providers**, turn off "Allow new users to sign up". Accounts are created by the team.

## Deploy

Every push to `main` deploys automatically on Netlify (settings are in `netlify.toml`).

## Design

The approved mockups are in `teachu-design/`, which is the visual source of truth.
