/* Lien privé envoyé au client sur WhatsApp : affiche le devis PDF (https://…/d/<identifiant>). */
import { rest } from '@/lib/supabase';
import { avecDefauts, type Estimation } from '@/app/(fr)/atelier/devis-calcul';
import { devisPdfOctets, nomFichierDevis } from '@/app/(fr)/atelier/devis-pdf';

type Ctx = { params: Promise<{ lien: string }> };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const introuvable = () => new Response('Ce devis est introuvable ou n’est plus disponible. Contactez l’atelier BeART sur WhatsApp.', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });

export async function GET(_req: Request, ctx: Ctx) {
  const { lien } = await ctx.params;
  if (!UUID.test(lien)) return introuvable();
  const r = await rest('rpc/devis_par_lien', { method: 'POST', body: JSON.stringify({ p_lien: lien }) });
  const d = r.ok ? await r.json() : null;
  if (!d || !d.estimation) return introuvable();
  const rt = await rest('rpc/tarifs_vente', { method: 'POST', body: '{}' });
  const tarifs = avecDefauts(rt.ok ? await rt.json() : null);
  const e = d.estimation as Estimation;
  const pdf = await devisPdfOctets(e, tarifs, { nom: d.nom, ville: d.ville, contact: d.contact, motif: d.motif, config: d.config, apercu: null });
  return new Response(pdf, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename="${nomFichierDevis(e, d)}"`,
      'Cache-Control': 'private, no-store',
      'X-Robots-Tag': 'noindex',
    },
  });
}
