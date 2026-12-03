/* Actions de l'atelier sur une demande : changer le statut, supprimer (connexion requise) */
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
  if (!id || !STATUTS.includes(b.statut)) return NextResponse.json({ error: 'Requête invalide' }, { status: 400 });
  const r = await rest(`devis?id=eq.${id}`, { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: JSON.stringify({ statut: b.statut }) }, true);
  if (r.status === 401) return NextResponse.json({ error: 'Connexion requise' }, { status: 401 });
  const rows = r.ok ? await r.json() : [];
  if (!rows.length) return NextResponse.json({ error: 'Mise à jour refusée' }, { status: 403 });
  return NextResponse.json(rows[0]);
}

export async function DELETE(req: Request, ctx: Ctx) {
  if (!sameOrigin(req)) return NextResponse.json({ error: 'Origine refusée' }, { status: 403 });
  const id = await idOf(ctx);
  if (!id) return NextResponse.json({ error: 'Requête invalide' }, { status: 400 });
  const r = await rest(`devis?id=eq.${id}`, { method: 'DELETE', headers: { Prefer: 'return=representation' } }, true);
  if (r.status === 401) return NextResponse.json({ error: 'Connexion requise' }, { status: 401 });
  const rows = r.ok ? await r.json() : [];
  if (!rows.length) return NextResponse.json({ error: 'Suppression refusée' }, { status: 403 });
  return NextResponse.json({ ok: true });
}
