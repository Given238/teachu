-- =====================================================================
-- teach'u · 001_init.sql
-- Paste the whole file into Supabase → SQL Editor → Run.
-- Creates tables, Row Level Security, storage buckets and the sign-up trigger.
-- Safe to run once on a fresh project.
-- =====================================================================

create extension if not exists pgcrypto with schema extensions;

-- ---------------------------------------------------------------------
-- 1. Tables
-- ---------------------------------------------------------------------

create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  role        text not null default 'student' check (role in ('student', 'tutor')),
  full_name   text not null default '',
  username    text unique,
  grade       text,            -- e.g. '7', '10'
  school      text,
  avatar_url  text,
  created_at  timestamptz not null default now()
);

create table public.tutor_profiles (
  id          uuid primary key references public.profiles (id) on delete cascade,
  bio         text not null default '',
  subjects    text[] not null default '{}',
  grades      text,            -- e.g. '7–10'
  modes       text[] not null default '{Online}'
              check (modes <@ array['Online', 'Onsite']::text[]),
  price_from  int check (price_from is null or price_from >= 0),
  photo_url   text,
  whatsapp    text,
  is_public   boolean not null default false
);

create table public.tutor_students (
  tutor_id    uuid not null references public.profiles (id) on delete cascade,
  student_id  uuid not null references public.profiles (id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (tutor_id, student_id)
);
create index tutor_students_student_idx on public.tutor_students (student_id);

create table public.lessons (
  id          uuid primary key default gen_random_uuid(),
  student_id  uuid not null references public.profiles (id) on delete cascade,
  tutor_id    uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  subject     text not null,
  topic       text not null default '',
  date        date not null,
  start_time  time,
  end_time    time,
  mode        text not null default 'Online' check (mode in ('Online', 'Onsite')),
  status      text not null default 'scheduled' check (status in ('scheduled', 'done')),
  summary     text[] not null default '{}',
  tutor_note  text,
  homework    text,
  quiz_score  int check (quiz_score between 0 and 100),
  created_at  timestamptz not null default now()
);
create index lessons_student_idx on public.lessons (student_id, date desc);
create index lessons_tutor_idx on public.lessons (tutor_id, date desc);

create table public.exams (
  id          uuid primary key default gen_random_uuid(),
  student_id  uuid not null references public.profiles (id) on delete cascade,
  created_by  uuid default auth.uid() references public.profiles (id) on delete set null,
  type        text not null check (type in ('UH', 'PTS', 'PAS', 'Try out')),
  subject     text not null,
  date        date not null,
  scope       text,
  score       int check (score between 0 and 100),   -- null = not taken yet
  created_at  timestamptz not null default now()
);
create index exams_student_idx on public.exams (student_id, date);

create table public.resources (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  type        text not null check (type in ('materi', 'past_paper', 'latihan')),
  subject     text not null,
  grade       text,
  file_path   text not null,   -- path inside the "resources" storage bucket
  size_bytes  bigint,
  lesson_id   uuid references public.lessons (id) on delete set null,
  uploaded_by uuid default auth.uid() references public.profiles (id) on delete set null,
  created_at  timestamptz not null default now()
);
create index resources_subject_idx on public.resources (subject, type);

-- ---------------------------------------------------------------------
-- 2. Helper functions (security definer so policies don't recurse)
-- ---------------------------------------------------------------------

create or replace function public.is_tutor()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'tutor');
$$;

-- true when the signed-in tutor is linked to this student
create or replace function public.teaches(p_student uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.tutor_students
    where tutor_id = auth.uid() and student_id = p_student
  );
$$;

-- true when this tutor is linked to the signed-in student
create or replace function public.is_my_tutor(p_tutor uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.tutor_students
    where student_id = auth.uid() and tutor_id = p_tutor
  );
$$;

create or replace function public.is_public_tutor(p_tutor uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.tutor_profiles where id = p_tutor and is_public);
$$;

-- ---------------------------------------------------------------------
-- 3. Sign-up trigger: every new auth user gets a profiles row.
--    Role comes from sign-up metadata: { "role": "tutor" | "student" }.
-- ---------------------------------------------------------------------

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
begin
  insert into public.profiles (id, role, full_name, username, grade, school)
  values (
    new.id,
    case when meta->>'role' = 'tutor' then 'tutor' else 'student' end,
    coalesce(nullif(meta->>'full_name', ''), split_part(new.email, '@', 1)),
    nullif(meta->>'username', ''),
    nullif(meta->>'grade', ''),
    nullif(meta->>'school', '')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------
-- 4. Privileges (RLS below decides which rows)
-- ---------------------------------------------------------------------

grant usage on schema public to anon, authenticated;

grant select on public.profiles, public.tutor_profiles to anon;
grant select on all tables in schema public to authenticated;
grant insert, update, delete on public.lessons, public.exams, public.resources to authenticated;
grant insert, update on public.tutor_profiles to authenticated;

-- users may edit their own profile, but never their role
revoke insert, update, delete on public.profiles from anon, authenticated;
grant update (full_name, username, grade, school, avatar_url) on public.profiles to authenticated;

-- tutor_students is managed by the team in the dashboard (no client writes)
revoke insert, update, delete on public.tutor_students from anon, authenticated;

-- ---------------------------------------------------------------------
-- 5. Row Level Security
-- ---------------------------------------------------------------------

alter table public.profiles        enable row level security;
alter table public.tutor_profiles  enable row level security;
alter table public.tutor_students  enable row level security;
alter table public.lessons         enable row level security;
alter table public.exams           enable row level security;
alter table public.resources       enable row level security;

-- profiles ------------------------------------------------------------
create policy "profiles: read own"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()));

create policy "profiles: tutors read their students"
  on public.profiles for select to authenticated
  using (public.teaches(id));

create policy "profiles: students read their tutors"
  on public.profiles for select to authenticated
  using (public.is_my_tutor(id));

create policy "profiles: anyone reads public tutors"
  on public.profiles for select to anon, authenticated
  using (role = 'tutor' and public.is_public_tutor(id));

create policy "profiles: update own"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- tutor_profiles ------------------------------------------------------
create policy "tutor_profiles: anyone reads public"
  on public.tutor_profiles for select to anon, authenticated
  using (is_public);

create policy "tutor_profiles: tutor reads own"
  on public.tutor_profiles for select to authenticated
  using (id = (select auth.uid()));

create policy "tutor_profiles: students read their tutors"
  on public.tutor_profiles for select to authenticated
  using (public.is_my_tutor(id));

create policy "tutor_profiles: tutor creates own"
  on public.tutor_profiles for insert to authenticated
  with check (id = (select auth.uid()) and public.is_tutor());

create policy "tutor_profiles: tutor updates own"
  on public.tutor_profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()) and public.is_tutor());

-- tutor_students --------------------------------------------------------
create policy "tutor_students: both sides read"
  on public.tutor_students for select to authenticated
  using (tutor_id = (select auth.uid()) or student_id = (select auth.uid()));

-- lessons ---------------------------------------------------------------
create policy "lessons: student reads own"
  on public.lessons for select to authenticated
  using (student_id = (select auth.uid()));

create policy "lessons: tutor reads linked students"
  on public.lessons for select to authenticated
  using (public.teaches(student_id));

create policy "lessons: tutor inserts for linked students"
  on public.lessons for insert to authenticated
  with check (tutor_id = (select auth.uid()) and public.teaches(student_id));

create policy "lessons: tutor updates linked students"
  on public.lessons for update to authenticated
  using (public.teaches(student_id))
  with check (public.teaches(student_id));

create policy "lessons: tutor deletes linked students"
  on public.lessons for delete to authenticated
  using (public.teaches(student_id));

-- exams -----------------------------------------------------------------
create policy "exams: student reads own"
  on public.exams for select to authenticated
  using (student_id = (select auth.uid()));

create policy "exams: tutor reads linked students"
  on public.exams for select to authenticated
  using (public.teaches(student_id));

create policy "exams: tutor inserts for linked students"
  on public.exams for insert to authenticated
  with check (created_by = (select auth.uid()) and public.teaches(student_id));

create policy "exams: tutor updates linked students"
  on public.exams for update to authenticated
  using (public.teaches(student_id))
  with check (public.teaches(student_id));

create policy "exams: tutor deletes linked students"
  on public.exams for delete to authenticated
  using (public.teaches(student_id));

-- resources ---------------------------------------------------------------
create policy "resources: logged-in users read"
  on public.resources for select to authenticated
  using (true);

create policy "resources: tutors insert"
  on public.resources for insert to authenticated
  with check (public.is_tutor() and uploaded_by = (select auth.uid()));

create policy "resources: uploader updates"
  on public.resources for update to authenticated
  using (uploaded_by = (select auth.uid()) and public.is_tutor())
  with check (uploaded_by = (select auth.uid()));

create policy "resources: uploader deletes"
  on public.resources for delete to authenticated
  using (uploaded_by = (select auth.uid()) and public.is_tutor());

-- ---------------------------------------------------------------------
-- 6. Storage buckets
--    resources     private, PDFs only, 20 MB: logged-in read, tutors write
--    tutor-photos  public, images only, 5 MB: tutors write into their own folder (<user id>/...)
-- ---------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('resources', 'resources', false, 20971520, array['application/pdf']),
  ('tutor-photos', 'tutor-photos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "resources bucket: logged-in read"
  on storage.objects for select to authenticated
  using (bucket_id = 'resources');

create policy "resources bucket: tutors upload"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'resources' and public.is_tutor());

create policy "resources bucket: uploader updates"
  on storage.objects for update to authenticated
  using (bucket_id = 'resources' and owner_id = (select auth.uid())::text and public.is_tutor());

create policy "resources bucket: uploader deletes"
  on storage.objects for delete to authenticated
  using (bucket_id = 'resources' and owner_id = (select auth.uid())::text and public.is_tutor());

-- photos are public anyway; a select policy is also needed for upsert/overwrite
create policy "tutor-photos: anyone reads"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'tutor-photos');

create policy "tutor-photos: tutors upload own folder"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'tutor-photos' and public.is_tutor()
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "tutor-photos: tutors update own folder"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'tutor-photos' and public.is_tutor()
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "tutor-photos: tutors delete own folder"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'tutor-photos' and public.is_tutor()
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
