-- ArtDeco · tarifs et estimations de devis (à lancer une fois, après supabase-securite.sql)
-- Supabase > SQL Editor > New query > coller > Run

-- 1. L'estimation modifiée par l'atelier est gardée avec chaque demande
alter table public.devis add column if not exists estimation jsonb;

-- 2. Paramètres de l'atelier : grille de tarifs et informations société (une seule ligne)
create table if not exists public.parametres (
  id         int primary key default 1 check (id = 1),
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
insert into public.parametres (id) values (1) on conflict do nothing;
alter table public.parametres enable row level security;

drop policy if exists "lecture admin" on public.parametres;
create policy "lecture admin" on public.parametres for select to authenticated using (public.is_admin());
drop policy if exists "maj admin" on public.parametres;
create policy "maj admin" on public.parametres for update to authenticated using (public.is_admin()) with check (public.is_admin());

grant select, update on public.parametres to authenticated;
