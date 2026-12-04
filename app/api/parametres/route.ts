/* Paramètres de l'atelier (grille de tarifs, informations société) : lecture et mise à jour, connexion requise */
import { NextResponse } from 'next/server';
import { rest, sameOrigin } from '@/lib/supabase';

export async function GET() {
  const r = await rest('parametres?id=eq.1&select=data,updated_at', {}, true);
  if (r.status === 401) return r;
  if (!r.ok) return NextResponse.json({ error: 'Lecture impossible' }, { status: 502 });
  const rows = await r.json();
  return NextResponse.json(rows[0] ?? { data: {} });
}

export async function PUT(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ error: 'Origine refusée' }, { status: 403 });
  const b = await req.json().catch(() => null);
  if (!b || typeof b.data !== 'object' || Array.isArray(b.data) || JSON.stringify(b.data).length > 20000)
    return NextResponse.json({ error: 'Requête invalide' }, { status: 400 });
  const r = await rest('parametres?id=eq.1', {
    method: 'PATCH', headers: { Prefer: 'return=representation' },
    body: JSON.stringify({ data: b.data, updated_at: new Date().toISOString() }),
  }, true);
  if (r.status === 401) return r;
  const rows = r.ok ? await r.json() : [];
  if (!rows.length) return NextResponse.json({ error: 'Enregistrement refusé' }, { status: 403 });
  return NextResponse.json(rows[0]);
}
