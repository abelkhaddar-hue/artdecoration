-- BeART · envoi du devis sur WhatsApp depuis l'atelier (à lancer une fois, après supabase-devis.sql)
-- Supabase > SQL Editor > New query > coller > Run

-- 1. Résultat du dernier envoi WhatsApp (envoyé ou erreur, date, numéro)
alter table public.devis add column if not exists whatsapp jsonb;

-- 2. Lien privé vers le devis PDF, envoyé au client dans le message WhatsApp
--    (identifiant aléatoire impossible à deviner, créé par l'atelier au moment de l'envoi)
alter table public.devis add column if not exists lien uuid unique;

-- 3. Lecture du devis par son lien, pour afficher le PDF au client (rien d'autre n'est lisible)
create or replace function public.devis_par_lien(p_lien uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('nom', nom, 'ville', ville, 'contact', contact, 'motif', motif, 'config', config, 'estimation', estimation)
  from public.devis where lien = p_lien and estimation is not null;
$$;

-- 4. Tarifs de vente pour l'en-tête du devis (sans les prix fournisseur, qui restent privés)
create or replace function public.tarifs_vente() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(data, '{}'::jsonb) - 'fournisseur' from public.parametres where id = 1;
$$;

revoke all on function public.devis_par_lien(uuid), public.tarifs_vente() from public;
grant execute on function public.devis_par_lien(uuid), public.tarifs_vente() to anon, authenticated;
