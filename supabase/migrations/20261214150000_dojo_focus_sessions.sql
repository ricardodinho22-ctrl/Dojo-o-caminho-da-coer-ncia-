-- DOJO 2.5: histórico de sessões de foco por perfil.
-- Alteração aditiva; não modifica nem remove dados existentes.
alter table public.dojo_profiles
  add column if not exists focus_sessions jsonb not null default '[]'::jsonb;
