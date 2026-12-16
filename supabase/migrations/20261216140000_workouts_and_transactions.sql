-- Módulos Treinos e Financeiro: uma tabela por módulo, privada por usuário.

create table public.workouts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  performed_on date not null default current_date,
  kind text not null default 'strength'
    check (kind in ('strength', 'cardio', 'sport', 'mobility', 'other')),
  title text not null check (char_length(trim(title)) between 1 and 120),
  duration_min integer check (duration_min between 1 and 1440),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  occurred_on date not null default current_date,
  kind text not null check (kind in ('income', 'expense')),
  amount numeric(12, 2) not null check (amount > 0),
  description text not null check (char_length(trim(description)) between 1 and 200),
  category text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index workouts_user_date_idx on public.workouts (user_id, performed_on desc);
create index transactions_user_date_idx on public.transactions (user_id, occurred_on desc);

create trigger workouts_set_updated_at before update on public.workouts
  for each row execute function public.set_updated_at();
create trigger transactions_set_updated_at before update on public.transactions
  for each row execute function public.set_updated_at();

alter table public.workouts enable row level security;
alter table public.transactions enable row level security;

create policy "Users manage own workouts" on public.workouts
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users manage own transactions" on public.transactions
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

revoke all on table public.workouts, public.transactions from anon;
grant select, insert, update, delete on table public.workouts, public.transactions to authenticated;
