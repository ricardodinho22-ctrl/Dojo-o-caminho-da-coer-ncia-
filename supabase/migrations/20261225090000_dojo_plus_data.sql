-- DOJO Plus beta: armazenamento aditivo no perfil existente.
-- Não altera políticas RLS; dojo_profiles continua isolada por user_id.
alter table public.dojo_profiles
  add column if not exists plus_data jsonb not null
  default '{"version":1,"routines":[],"workouts":[],"practices":[],"projects":[]}'::jsonb;

insert into public.dojo_schema_migrations(version, description)
values (7, 'Add local-first DOJO Plus beta data container')
on conflict (version) do nothing;
