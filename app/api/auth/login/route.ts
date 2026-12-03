/* Connexion de l'atelier : vérifie e-mail et mot de passe auprès de Supabase, puis pose un cookie httpOnly */
import { NextResponse } from 'next/server';
import { configured, login, sameOrigin } from '@/lib/supabase';

export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ error: 'Origine refusée' }, { status: 403 });
  if (!configured()) return NextResponse.json({ error: 'Serveur non configuré' }, { status: 503 });
  const b = await req.json().catch(() => ({}));
  if (typeof b.email !== 'string' || typeof b.password !== 'string' || !b.email || !b.password)
    return NextResponse.json({ error: 'E-mail et mot de passe requis' }, { status: 400 });
  const ok = await login(b.email.trim(), b.password);
  if (!ok) return NextResponse.json({ error: 'Connexion refusée' }, { status: 401 });
  return NextResponse.json({ ok: true });
}
