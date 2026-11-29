-- DOJO 2.0 — execute no SQL Editor do Supabase.
-- O script preserva os dados existentes e adiciona os campos da versão 2.0.

create table if not exists public.dojo_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  habits jsonb not null default '[]'::jsonb,
  checks jsonb not null default '{}'::jsonb,
  journal jsonb not null default '[]'::jsonb,
  goals jsonb not null default '[]'::jsonb,
  reviews jsonb not null default '[]'::jsonb,
  custom_quotes jsonb not null default '[]'::jsonb,
  reminders jsonb not null default '{"enabled":false,"morning":"07:00","night":"21:00"}'::jsonb,
  revision bigint not null default 1,
  updated_at timestamptz not null default now()
);

alter table public.dojo_profiles
  add column if not exists custom_quotes jsonb not null default '[]'::jsonb,
  add column if not exists reminders jsonb not null default '{"enabled":false,"morning":"07:00","night":"21:00"}'::jsonb,
  add column if not exists revision bigint not null default 1;

alter table public.dojo_profiles enable row level security;

drop policy if exists "Users can read own dojo profile" on public.dojo_profiles;
create policy "Users can read own dojo profile"
  on public.dojo_profiles for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own dojo profile" on public.dojo_profiles;
create policy "Users can insert own dojo profile"
  on public.dojo_profiles for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own dojo profile" on public.dojo_profiles;
create policy "Users can update own dojo profile"
  on public.dojo_profiles for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- A chave pública do Supabase pode ficar no cliente. Nunca use service_role/secret no DOJO.


-- Controle otimista de concorrência: cada gravação incrementa revision.
create table if not exists public.dojo_schema_migrations (
  version integer primary key,
  description text not null,
  applied_at timestamptz not null default now()
);
insert into public.dojo_schema_migrations(version,description)
values (2,'DOJO 2.0 profile revision and conflict control')
on conflict (version) do nothing;
