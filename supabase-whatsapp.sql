-- BeART · envoi automatique du devis sur WhatsApp (à lancer une fois, après supabase-devis.sql)
-- Supabase > SQL Editor > New query > coller > Run

-- 1. Résultat de l'envoi WhatsApp gardé avec chaque demande (envoyé, ignoré ou erreur)
alter table public.devis add column if not exists whatsapp jsonb;

-- 2. Enregistrer une demande et récupérer son numéro (pour numéroter le devis envoyé)
create or replace function public.devis_inserer(
  p_nom text, p_ville text, p_contact text, p_note text, p_message text,
  p_motif text, p_config jsonb, p_apercu text
) returns bigint
language sql security definer set search_path = public as $$
  insert into public.devis (nom, ville, contact, note, message, motif, config, apercu)
  values (p_nom, p_ville, p_contact, p_note, p_message, p_motif, p_config, p_apercu)
  returning id;
$$;

-- 3. Noter le résultat de l'envoi, une seule fois et seulement juste après la demande
create or replace function public.devis_whatsapp(p_id bigint, p_statut jsonb) returns void
language sql security definer set search_path = public as $$
  update public.devis set whatsapp = p_statut
  where id = p_id and whatsapp is null and created_at > now() - interval '15 minutes';
$$;

-- 4. Tarifs de vente pour calculer le devis (sans les prix fournisseur, qui restent privés)
create or replace function public.tarifs_vente() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(data, '{}'::jsonb) - 'fournisseur' from public.parametres where id = 1;
$$;

revoke all on function public.devis_inserer(text,text,text,text,text,text,jsonb,text), public.devis_whatsapp(bigint,jsonb), public.tarifs_vente() from public;
grant execute on function public.devis_inserer(text,text,text,text,text,text,jsonb,text), public.devis_whatsapp(bigint,jsonb), public.tarifs_vente() to anon, authenticated;
