/* Connexion de l'atelier, étape 1 : e-mail et mot de passe.
   5 essais ratés par adresse IP ou par e-mail bloquent la connexion 15 minutes. */
import { NextResponse } from 'next/server';
import { clientIp, configured, loginBlocked, loginFailed, mfaState, passwordLogin, sameOrigin } from '@/lib/supabase';

export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ error: 'Origine refusée' }, { status: 403 });
  if (!configured()) return NextResponse.json({ error: 'Serveur non configuré' }, { status: 503 });
  const b = await req.json().catch(() => ({}));
  if (typeof b.email !== 'string' || typeof b.password !== 'string' || !b.email || !b.password || b.email.length > 200 || b.password.length > 200)
    return NextResponse.json({ error: 'E-mail et mot de passe requis' }, { status: 400 });

  const email = b.email.trim().toLowerCase();
  const keys = [`ip:${clientIp(req)}`, `email:${email}`];
  if (await loginBlocked(keys))
    return NextResponse.json({ error: 'Trop d’essais. Réessayez dans 15 minutes.' }, { status: 429 });

  if (!(await passwordLogin(email, b.password))) {
    await loginFailed(keys);
    return NextResponse.json({ error: 'Connexion refusée' }, { status: 401 });
  }
  const { state } = await mfaState();
  return NextResponse.json({ step: state }); // « enroll » : installer la 2FA, « verify » : saisir le code
}
