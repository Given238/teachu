# teach'u

**Bimbel oleh pelajar, untuk pelajar.** teach'u is a peer-tutoring website: students book sessions with tutors their own age, then follow their progress in a playful, Duolingo-style dashboard. Built as a group project (Proyek Kokurikuler).

**Live:** https://teachuu.netlify.app

## Features

**Public pages**
- Landing page: hero with the mascot, subjects with live prices, featured tutors, how it works, pricing.
- Tutor list (`/tutors`): search, subject filter chips synced to `?subject=`, Gumroad-style cards.
- Tutor profile + booking (`/tutors/:id`): package, mode and slot picker that opens a pre-filled WhatsApp message.

**Student app** (`/app`, login required)
- Dashboard: stats that count up (average score, sessions, study hours, weekly streak, nearest exam), quiz-score trend chart, average per subject, exam progress with the biggest improvement, upcoming exams with H-x countdowns, recent and next session.
- Lesson log: every finished session with its summary, tutor note, homework and attached PDFs.
- Calendar: month grid of lessons (pink) and exams (yellow), plus a 7-day agenda.
- Resource bank: PDFs (materi, past paper, latihan soal) with search and subject/grade filters; open or download through 1-hour signed links.

**Tutor panel** (`/app/tutor`, tutors only)
- Record a finished session (summary, note, quiz score, homework, optional PDF).
- Upload PDFs to the resource bank (max 10 MB).
- Add exams for students and fill in scores inline. A score that beats the previous one triggers mascot + confetti.
- "Siswaku" table with a read-only view of each student's dashboard (`/app?student=<id>`).
- Calendar form to schedule lessons and exams.

**Everywhere**
- Mobile-first: the app sidebar becomes a top bar with scrolling pills under 768 px; tables scroll inside their own box.
- Friendly Indonesian empty, loading and error states with the mascot, plus an error boundary.
- Motion (page transitions, count-ups, chart draw-in, mascot moods) that turns off under `prefers-reduced-motion`.
- Row Level Security: students can only read their own data; tutors can only write for students linked to them.

## Tech stack

- Vite + React 19 + TypeScript
- Tailwind CSS v4
- React Router
- Supabase (Postgres, Auth, Storage, Row Level Security)
- Recharts (dashboard chart), canvas-confetti
- Netlify (hosting, auto-deploys from `main`)

## Run it locally

```bash
npm install
cp .env.example .env.local   # then fill in the two values below
npm run dev
```

Other scripts: `npm run build`, `npm run lint`, `npm run preview`.

### Environment variables

Set these in `.env.local` locally, and in Netlify under **Project configuration → Environment variables**:

| Name | What |
| --- | --- |
| `VITE_SUPABASE_URL` | Supabase Project URL (Project Settings → API) |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key (Project Settings → API) |

Never commit `.env.local`.

## Supabase setup (once)

1. Create a project at supabase.com and copy the two values above.
2. In **SQL Editor**, run `supabase/migrations/001_init.sql` (tables, RLS, storage buckets, sign-up trigger).
3. Optional demo data: open `supabase/seed.sql` in the SQL Editor, set `demo_password` there (don't commit it), and run it.
4. Demo PDFs for the resource bank: `node scripts/make-seed-pdfs.mjs`, then upload them with
   `SEED_PASSWORD='<demo password>' node scripts/upload-seed-pdfs.mjs` (PowerShell: `$env:SEED_PASSWORD = '...'; node scripts/upload-seed-pdfs.mjs`).
5. In **Authentication → Sign In / Providers**, turn off "Allow new users to sign up". Accounts are created by the team.

To check the security rules against the live project: `SEED_PASSWORD='<demo password>' node scripts/check-rls.mjs`.

## Demo accounts

Created by `supabase/seed.sql`. They all share the demo password set in that file (ask the team; it's not in this repo).

| Role | Email |
| --- | --- |
| Tutor (Biologi) | clement@teachu.test |
| Tutor (Matematika) | callysta@teachu.test |
| Tutor (Programming) | given@teachu.test |
| Tutor (Fisika) | elizabeth@teachu.test |
| Tutor (Art) | charlene@teachu.test |
| Tutor (Art – Crocheting) | daniela@teachu.test |
| Student | siswa1@teachu.test |
| Student | siswa2@teachu.test |
| Student | siswa3@teachu.test |

## Contact details

WhatsApp, Instagram and TikTok are set in `src/lib/config.ts` (marked `PLACEHOLDER`). The TikTok button stays hidden until a handle is filled in.

## Design

The approved mockups are in `teachu-design/` and are the visual source of truth. Original mascot and logo artwork live in `teachu-design/assets/`; `node scripts/optimize-images.mjs` regenerates the compressed copies in `public/`.

## Deploy

Every push to `main` deploys automatically on Netlify (settings in `netlify.toml`).
