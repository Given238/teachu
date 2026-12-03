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

## Deploy

Every push to `main` deploys automatically on Netlify (settings are in `netlify.toml`).

## Design

The approved mockups are in `teachu-design/`, which is the visual source of truth.
