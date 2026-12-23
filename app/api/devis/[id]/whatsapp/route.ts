/* Envoi du devis d'une demande sur WhatsApp, au clic de l'atelier (connexion requise).
   Réponse { mode: 'api' } si le PDF est parti par l'API WhatsApp, { mode: 'manuel' } si l'API n'est pas configurée :
   l'atelier télécharge alors le PDF et ouvre la discussion WhatsApp avec le message prêt. */
import { NextResponse } from 'next/server';
import { rest, sameOrigin } from '@/lib/supabase';
import { avecDefauts, type Estimation } from '@/app/(fr)/atelier/devis-calcul';
import { whatsappActif, envoyerDevisPdf } from '@/lib/whatsapp';

type Ctx = { params: Promise<{ id: string }> };
export const maxDuration = 30;

export async function POST(req: Request, ctx: Ctx) {
  if (!sameOrigin(req)) return NextResponse.json({ error: 'Origine refusée' }, { status: 403 });
  const { id } = await ctx.params;
  if (!/^\d+$/.test(id)) return NextResponse.json({ error: 'Requête invalide' }, { status: 400 });
  const b = await req.json().catch(() => ({}));
  const e = b.estimation as Estimation;
  if (!e || typeof e !== 'object' || !Array.isArray(e.lignes) || JSON.stringify(e).length > 20000)
    return NextResponse.json({ error: 'Estimation invalide' }, { status: 400 });

  // Demande et tarifs, lus avec la session de l'atelier (2FA)
  const rd = await rest(`devis?id=eq.${id}&select=nom,ville,contact,motif,config`, {}, true);
  if (rd.status === 401) return rd;
  const rows = rd.ok ? await rd.json() : [];
  if (!rows.length) return NextResponse.json({ error: 'Demande introuvable' }, { status: 404 });
  // Sans API Meta : on enregistre le devis avec un lien privé vers son PDF ; l'atelier l'envoie depuis WhatsApp Web
  if (!whatsappActif()) {
    const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    const lien = typeof b.lien === 'string' && UUID.test(b.lien) ? b.lien : crypto.randomUUID();
    const up = await rest(`devis?id=eq.${id}`, { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ estimation: e, lien }) }, true);
    if (!up.ok) return NextResponse.json({ mode: 'manuel', raison: 'lien indisponible (script supabase-whatsapp.sql à lancer)' });
    const origin = new URL(req.url).origin;
    return NextResponse.json({ mode: 'web', url: `${origin}/d/${lien}` });
  }

  const rp = await rest('parametres?id=eq.1&select=data', {}, true);
  const tarifs = avecDefauts(rp.ok ? (await rp.json())[0]?.data : null);
  const res = await envoyerDevisPdf(e, tarifs, rows[0]);

  // On garde le devis envoyé et le résultat de l'envoi (colonne « whatsapp » : script supabase-whatsapp.sql)
  const statut = { etat: res.ok ? 'envoye' : 'erreur', raison: res.raison, numero: res.numero, total_ttc: res.total_ttc, at: new Date().toISOString() };
  const patch = res.ok ? { estimation: e, whatsapp: statut } : { whatsapp: statut };
  const up = await rest(`devis?id=eq.${id}`, { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify(patch) }, true);
  if (!up.ok && res.ok) await rest(`devis?id=eq.${id}`, { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ estimation: e }) }, true);

  return NextResponse.json({ mode: 'api', ...res, statut }, { status: res.ok ? 200 : 502 });
}
