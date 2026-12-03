/* Connexion de l'atelier, étape 2 : double vérification (code à 6 chiffres d'une appli d'authentification)
   GET  : étape en cours
   POST { action: 'enroll' }                  : crée le QR code à scanner (première fois)
   POST { action: 'verify', code, factorId? } : valide le code */
import { NextResponse } from 'next/server';
import { clientIp, loginBlocked, loginFailed, mfaEnroll, mfaState, mfaVerify, sameOrigin } from '@/lib/supabase';

export async function GET() {
  const { state } = await mfaState();
  return NextResponse.json({ step: state });
}

export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ error: 'Origine refusée' }, { status: 403 });
  const b = await req.json().catch(() => ({}));

  if (b.action === 'enroll') {
    const f = await mfaEnroll();
    if (!f) return NextResponse.json({ error: 'Installation impossible' }, { status: 400 });
    return NextResponse.json(f);
  }

  if (b.action === 'verify') {
    if (typeof b.code !== 'string' || !/^\d{6}$/.test(b.code))
      return NextResponse.json({ error: 'Le code fait 6 chiffres' }, { status: 400 });
    const keys = [`mfa-ip:${clientIp(req)}`];
    if (await loginBlocked(keys)) return NextResponse.json({ error: 'Trop d’essais. Réessayez dans 15 minutes.' }, { status: 429 });
    const ok = await mfaVerify(b.code, typeof b.factorId === 'string' ? b.factorId : undefined);
    if (!ok) { await loginFailed(keys); return NextResponse.json({ error: 'Code incorrect' }, { status: 401 }); }
    return NextResponse.json({ step: 'ok' });
  }

  return NextResponse.json({ error: 'Action inconnue' }, { status: 400 });
}
