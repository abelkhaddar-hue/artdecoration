/* Actions de l'atelier sur une demande : changer le statut, le devis ou la composition, supprimer (connexion requise) */
import { NextResponse } from 'next/server';
import { rest, sameOrigin } from '@/lib/supabase';

const STATUTS = ['nouveau', 'en cours', 'traité'];
type Ctx = { params: Promise<{ id: string }> };

async function idOf(ctx: Ctx) {
  const { id } = await ctx.params;
  return /^\d+$/.test(id) ? id : null;
}

export async function PATCH(req: Request, ctx: Ctx) {
  if (!sameOrigin(req)) return NextResponse.json({ error: 'Origine refusée' }, { status: 403 });
  const id = await idOf(ctx);
  const b = await req.json().catch(() => ({}));
  // Champs modifiables : le statut, l'estimation du devis et la composition ajustée dans le simulateur
  const patch: Record<string, unknown> = {};
  if (b.statut !== undefined) { if (!STATUTS.includes(b.statut)) return NextResponse.json({ error: 'Statut invalide' }, { status: 400 }); patch.statut = b.statut; }
  if (b.estimation !== undefined) {
    if (b.estimation !== null && (typeof b.estimation !== 'object' || JSON.stringify(b.estimation).length > 20000))
      return NextResponse.json({ error: 'Estimation invalide' }, { status: 400 });
    patch.estimation = b.estimation;
  }
  if (b.composition !== undefined) {
    const c = b.composition, cf = c?.config;
    const mesure = (v: unknown) => typeof v === 'number' && v >= 20 && v <= 2000;
    if (!cf || typeof cf !== 'object' || Array.isArray(cf) || !mesure(cf.W) || !mesure(cf.H) || JSON.stringify(cf).length > 100000 || typeof c.motif !== 'string')
      return NextResponse.json({ error: 'Composition invalide' }, { status: 400 });
    patch.config = cf;
    patch.motif = c.motif.slice(0, 40);
    patch.apercu = typeof c.apercu === 'string' && c.apercu.startsWith('<svg') && c.apercu.length <= 200000 ? c.apercu : null;
  }
  if (!id || !Object.keys(patch).length) return NextResponse.json({ error: 'Requête invalide' }, { status: 400 });
  const r = await rest(`devis?id=eq.${id}`, { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: JSON.stringify(patch) }, true);
  if (r.status === 401) return r;
  const rows = r.ok ? await r.json() : [];
  if (!rows.length) return NextResponse.json({ error: 'Mise à jour refusée' }, { status: 403 });
  return NextResponse.json(rows[0]);
}

export async function DELETE(req: Request, ctx: Ctx) {
  if (!sameOrigin(req)) return NextResponse.json({ error: 'Origine refusée' }, { status: 403 });
  const id = await idOf(ctx);
  if (!id) return NextResponse.json({ error: 'Requête invalide' }, { status: 400 });
  const r = await rest(`devis?id=eq.${id}`, { method: 'DELETE', headers: { Prefer: 'return=representation' } }, true);
  if (r.status === 401) return r;
  const rows = r.ok ? await r.json() : [];
  if (!rows.length) return NextResponse.json({ error: 'Suppression refusée' }, { status: 403 });
  return NextResponse.json({ ok: true });
}
