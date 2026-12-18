-- Heviex: user data. Run once in Supabase → SQL Editor.
-- The exercise catalog is NOT here: it's static (public/exercises.json).
-- Each row belongs to a user (user_id = auth.uid() by default) and RLS only lets them see/touch their own.

create table public.workouts (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  id text not null,
  started_at timestamptz not null,
  data jsonb not null, -- full Workout (exercises and sets)
  primary key (user_id, id)
);

create table public.exercise_notes (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  id text not null,
  exercise_id text not null,
  text text not null check (length(text) <= 5000),
  updated_at timestamptz not null,
  created_at timestamptz not null default now(),
  primary key (user_id, id)
);
create index exercise_notes_by_exercise on public.exercise_notes (user_id, exercise_id);

create table public.custom_exercises (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  id text not null,
  data jsonb not null, -- full Exercise
  primary key (user_id, id)
);

create table public.routines (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  id text not null,
  created_at timestamptz not null,
  data jsonb not null, -- full Routine (exercises and target sets)
  primary key (user_id, id)
);

alter table public.workouts enable row level security;
alter table public.exercise_notes enable row level security;
alter table public.custom_exercises enable row level security;
alter table public.routines enable row level security;

create policy "owner only" on public.workouts for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "owner only" on public.exercise_notes for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "owner only" on public.custom_exercises for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "owner only" on public.routines for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

grant select, insert, update, delete on public.workouts, public.exercise_notes, public.custom_exercises, public.routines to authenticated;
