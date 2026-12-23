/* Envoi du devis d'une demande sur WhatsApp, au clic de l'atelier (connexion requise).
   Réponse { mode: 'api' } si le PDF est parti par l'API WhatsApp, { mode: 'manuel' } si l'API n'est pas configurée :
   l'atelier partage alors le PDF depuis le navigateur (feuille de partage, ou téléchargement + discussion ouverte). */
import { NextResponse } from 'next/server';
import { rest, sameOrigin } from '@/lib/supabase';
import { avecDefauts, type Estimation } from '@/app/(fr)/atelier/devis-calcul';
import { whatsappActif, envoyerDevisPdf } from '@/lib/whatsapp';

type Ctx = { params: Promise<{ id: string }> };
export const maxDuration = 30;

/** L'atelier demande si l'envoi direct par l'API WhatsApp est configuré. */
export async function GET() {
  return NextResponse.json({ api: whatsappActif() });
}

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
  // Sans API Meta : on garde l'estimation envoyée ; le PDF est partagé depuis le navigateur de l'atelier
  if (!whatsappActif()) {
    await rest(`devis?id=eq.${id}`, { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ estimation: e }) }, true);
    return NextResponse.json({ mode: 'manuel' });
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
