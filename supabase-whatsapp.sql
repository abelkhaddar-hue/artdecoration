-- BeART · envoi du devis sur WhatsApp depuis l'atelier (à lancer une fois, après supabase-devis.sql)
-- Supabase > SQL Editor > New query > coller > Run
-- Garde avec chaque demande le résultat du dernier envoi WhatsApp (envoyé ou erreur, date, numéro).
alter table public.devis add column if not exists whatsapp jsonb;
