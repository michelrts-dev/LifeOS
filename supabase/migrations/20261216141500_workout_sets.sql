-- Séries de cada treino: exercício, carga e repetições. Uma linha por série.

alter table public.workouts
  add constraint workouts_id_user_id_key unique (id, user_id);

create table public.workout_sets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  workout_id uuid not null,
  exercise text not null check (char_length(trim(exercise)) between 1 and 120),
  weight_kg numeric(6, 2) check (weight_kg between 0 and 2000),
  reps integer not null check (reps between 1 and 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- A série só pode apontar para um treino do mesmo usuário.
  constraint workout_sets_workout_owner_fkey foreign key (workout_id, user_id)
    references public.workouts (id, user_id) on delete cascade
);

create index workout_sets_workout_owner_idx on public.workout_sets (workout_id, user_id);
create index workout_sets_user_exercise_idx on public.workout_sets (user_id, exercise);

create trigger workout_sets_set_updated_at before update on public.workout_sets
  for each row execute function public.set_updated_at();

alter table public.workout_sets enable row level security;

create policy "Users manage own workout sets" on public.workout_sets
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

revoke all on table public.workout_sets from anon;
grant select, insert, update, delete on table public.workout_sets to authenticated;
