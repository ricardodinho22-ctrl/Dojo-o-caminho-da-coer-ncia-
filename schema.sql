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


-- Garantir exclusão em cascata do perfil quando a conta Auth é excluída.
do $
declare
  fk_name text;
  user_id_attnum smallint;
begin
  select attnum into user_id_attnum
  from pg_attribute
  where attrelid = 'public.dojo_profiles'::regclass
    and attname = 'user_id'
    and not attisdropped;

  for fk_name in
    select conname
    from pg_constraint
    where conrelid = 'public.dojo_profiles'::regclass
      and contype = 'f'
      and conkey = array[user_id_attnum]
  loop
    execute format('alter table public.dojo_profiles drop constraint %I', fk_name);
  end loop;

  alter table public.dojo_profiles
    add constraint dojo_profiles_user_id_fkey
    foreign key (user_id) references auth.users(id) on delete cascade;
end $;

-- Controle otimista de concorrência e histórico de migrações versionadas.
create table if not exists public.dojo_schema_migrations (
  version integer primary key,
  description text not null,
  applied_at timestamptz not null default now()
);
insert into public.dojo_schema_migrations(version,description)
values
  (2,'DOJO 2.0 profile revision and conflict control'),
  (3,'Ensure account profile is removed with auth user')
on conflict (version) do nothing;
alter table public.dojo_schema_migrations enable row level security;
