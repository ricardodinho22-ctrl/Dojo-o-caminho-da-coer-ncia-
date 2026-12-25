-- DOJO 2.0 — migração idempotente para o Supabase.
-- Preserva perfis e dados existentes. Pode ser executada novamente.

create table if not exists public.dojo_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  habits jsonb not null default '[]'::jsonb,
  checks jsonb not null default '{}'::jsonb,
  journal jsonb not null default '[]'::jsonb,
  goals jsonb not null default '[]'::jsonb,
  reviews jsonb not null default '[]'::jsonb,
  daily_missions jsonb not null default '{}'::jsonb,
  focus_sessions jsonb not null default '[]'::jsonb,
  custom_quotes jsonb not null default '[]'::jsonb,
  reminders jsonb not null default '{"enabled":false,"morning":"07:00","night":"21:00"}'::jsonb,
  plus_data jsonb not null default '{"version":1,"routines":[],"workouts":[],"practices":[],"projects":[]}'::jsonb,
  revision bigint not null default 1,
  updated_at timestamptz not null default now()
);

alter table public.dojo_profiles
  add column if not exists custom_quotes jsonb not null default '[]'::jsonb,
  add column if not exists daily_missions jsonb not null default '{}'::jsonb,
  add column if not exists focus_sessions jsonb not null default '[]'::jsonb,
  add column if not exists reminders jsonb not null default '{"enabled":false,"morning":"07:00","night":"21:00"}'::jsonb,
  add column if not exists plus_data jsonb not null default '{"version":1,"routines":[],"workouts":[],"practices":[],"projects":[]}'::jsonb,
  add column if not exists revision bigint not null default 1;

alter table public.dojo_profiles enable row level security;

drop policy if exists "Users can read own dojo profile" on public.dojo_profiles;
create policy "Users can read own dojo profile"
  on public.dojo_profiles for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert own dojo profile" on public.dojo_profiles;
create policy "Users can insert own dojo profile"
  on public.dojo_profiles for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update own dojo profile" on public.dojo_profiles;
create policy "Users can update own dojo profile"
  on public.dojo_profiles for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

revoke all privileges on table public.dojo_profiles from anon, authenticated, public;
grant select, insert, update on table public.dojo_profiles to authenticated;

-- Preserva a FK existente quando já estiver configurada corretamente.
do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conrelid = 'public.dojo_profiles'::regclass
      and contype = 'f'
      and conkey = array[
        (select attnum from pg_attribute
         where attrelid = 'public.dojo_profiles'::regclass
           and attname = 'user_id' and not attisdropped)
      ]::smallint[]
      and confrelid = 'auth.users'::regclass
      and confdeltype = 'c'
  ) then
    alter table public.dojo_profiles
      add constraint dojo_profiles_user_id_fkey
      foreign key (user_id) references auth.users(id) on delete cascade;
  end if;
end $$;

create table if not exists public.dojo_schema_migrations (
  version integer primary key,
  description text not null,
  applied_at timestamptz not null default now()
);
alter table public.dojo_schema_migrations enable row level security;
revoke all privileges on table public.dojo_schema_migrations from anon, authenticated, public;

insert into public.dojo_schema_migrations(version, description)
values
  (2, 'DOJO 2.0 profile revision and conflict control'),
  (3, 'Ensure account profile is removed with auth user'),
  (4, 'Harden profile RLS and Data API grants'),
  (5, 'Add daily mission lifecycle data'),
  (6, 'Add per-user focus session history'),
  (7, 'Add local-first DOJO Plus beta data container')
on conflict (version) do nothing;

-- A chave publicável pode ficar no cliente. Nunca coloque service_role/secret no app.
