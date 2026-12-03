-- ArtDeco · renforcement de la sécurité (à lancer une fois, après supabase.sql)
-- Supabase > SQL Editor > New query > coller > Run

-- 1. Les demandes ne sont lisibles qu'avec la double vérification validée (niveau « aal2 »)
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(auth.jwt() ->> 'aal', '') = 'aal2'
     and exists (select 1 from public.admins where email = auth.jwt() ->> 'email');
$$;

-- 2. Compteur des essais de connexion ratés (5 par 15 minutes, par adresse IP et par e-mail)
create table if not exists public.login_attempts (
  id  bigint generated always as identity primary key,
  cle text not null,
  at  timestamptz not null default now()
);
create index if not exists login_attempts_cle_at on public.login_attempts (cle, at);
alter table public.login_attempts enable row level security;  -- aucune lecture directe

create or replace function public.login_bloque(p_cle text) returns boolean
language sql stable security definer set search_path = public as $$
  select count(*) >= 5 from public.login_attempts
  where cle = left(p_cle, 200) and at > now() - interval '15 minutes';
$$;

create or replace function public.login_echec(p_cle text) returns void
language sql security definer set search_path = public as $$
  delete from public.login_attempts where at < now() - interval '1 day';
  insert into public.login_attempts (cle) values (left(p_cle, 200));
$$;

revoke all on function public.login_bloque(text), public.login_echec(text) from public;
grant execute on function public.login_bloque(text), public.login_echec(text) to anon, authenticated;
