/* Mobilier (atelier uniquement) : tous les modèles avec prix catalogue, ancien prix, nom fournisseur et description.
   Ces données restent sur le serveur : elles ne sont envoyées qu'à l'atelier connecté (2FA + compte admin). */
import { NextResponse } from 'next/server';
import { rest } from '@/lib/supabase';
import { CATEGORIES } from '@/lib/catalogue';
import PRIX from '@/lib/server/mobilier-prix.json';

type Info = { prix: number; ancien: number | null; desc: string; fournisseur: string };

export async function GET() {
  // Vérifie la session auprès de la base (règle is_admin) avant de répondre
  const r = await rest('parametres?id=eq.1&select=id', {}, true);
  if (r.status === 401) return r;
  const ok = r.ok ? ((await r.json()) as unknown[]).length > 0 : false;
  if (!ok) return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });

  const P = PRIX as Record<string, Info>;
  const data = CATEGORIES.map(c => ({
    slug: c.slug, nom: c.fr.menu,
    modeles: c.produits.map(p => ({ ref: p.ref ?? '', nom: p.nom, type: p.type ?? '', dims: p.dims ?? '', img: p.img, ...(P[p.ref ?? ''] ?? { prix: 0, ancien: null, desc: '', fournisseur: '' }) })),
  }));
  return NextResponse.json(data, { headers: { 'Cache-Control': 'no-store' } });
}
