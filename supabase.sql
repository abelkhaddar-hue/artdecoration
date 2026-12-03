-- ArtDeco · table des demandes de devis
-- À coller une seule fois dans Supabase > SQL Editor > New query, puis cliquer sur Run.
-- AVANT de lancer : remplacer ton-email@exemple.fr (tout en bas) par l'e-mail du compte admin.

create table if not exists public.devis (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  nom         text not null check (char_length(nom) between 2 and 120),
  ville       text not null check (char_length(ville) between 2 and 120),
  contact     text not null check (char_length(contact) between 5 and 160),
  note        text check (char_length(note) <= 2000),
  message     text not null check (char_length(message) <= 8000),
  motif       text check (char_length(motif) <= 40),
  config      jsonb,
  apercu      text check (char_length(apercu) <= 200000),
  statut      text not null default 'nouveau' check (statut in ('nouveau','en cours','traité'))
);

-- Liste des e-mails autorisés à lire les demandes
create table if not exists public.admins (email text primary key);
alter table public.admins enable row level security;  -- personne ne lit cette liste depuis le site

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where email = auth.jwt() ->> 'email');
$$;

alter table public.devis enable row level security;

-- Les visiteurs peuvent seulement ENVOYER une nouvelle demande (ni lire, ni modifier)
drop policy if exists "envoi public" on public.devis;
create policy "envoi public" on public.devis for insert to anon, authenticated
  with check (statut = 'nouveau');

-- Seuls les admins lisent, changent le statut et suppriment
drop policy if exists "lecture admin" on public.devis;
create policy "lecture admin" on public.devis for select to authenticated using (public.is_admin());
drop policy if exists "maj admin" on public.devis;
create policy "maj admin" on public.devis for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "suppression admin" on public.devis;
create policy "suppression admin" on public.devis for delete to authenticated using (public.is_admin());

insert into public.admins (email) values ('abdelhak.network@gmail.com') on conflict do nothing;

-- Droits d'accès (nécessaires sur les nouveaux projets Supabase)
grant usage on schema public to anon, authenticated;
grant insert on public.devis to anon, authenticated;
grant select, update, delete on public.devis to authenticated;
grant execute on function public.is_admin() to authenticated;

-- Renforcement de la sécurité : voir supabase-securite.sql (2FA obligatoire, limite des essais de connexion)
