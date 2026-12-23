/* API des demandes de devis
   POST : un visiteur envoie sa demande (public)
   GET  : l'atelier liste les demandes (connexion requise) */
import { NextResponse, after } from 'next/server';
import { configured, rest } from '@/lib/supabase';
import { whatsappActif, envoyerDevisWhatsapp } from '@/lib/whatsapp';

const str = (v: unknown, min: number, max: number) =>
  typeof v === 'string' && v.trim().length >= min && v.trim().length <= max ? v.trim() : null;

// Limite simple : 5 demandes par adresse IP et par 10 minutes (mémoire du serveur)
const hits = new Map<string, number[]>();
function tooMany(ip: string) {
  const now = Date.now(), win = 10 * 60 * 1000;
  const list = (hits.get(ip) || []).filter(t => now - t < win);
  list.push(now);
  hits.set(ip, list);
  return list.length > 5;
}

// Anti-robot Cloudflare Turnstile : le jeton envoyé par le navigateur est vérifié auprès de Cloudflare
async function humanCheck(token: unknown, ip: string) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true; // pas encore configuré
  if (typeof token !== 'string' || !token || token.length > 2048) return false;
  const form = new URLSearchParams({ secret, response: token });
  if (ip !== 'local') form.set('remoteip', ip);
  try {
    const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: form, cache: 'no-store' });
    const j = await r.json();
    return j.success === true;
  } catch { return false; }
}

// Laisse le temps d'envoyer le devis sur WhatsApp après la réponse
export const maxDuration = 30;

export async function POST(req: Request) {
  if (!configured()) return NextResponse.json({ error: 'Serveur non configuré' }, { status: 503 });
  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return NextResponse.json({ error: 'Requête invalide' }, { status: 400 }); }

  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'local';
  if (tooMany(ip)) return NextResponse.json({ error: 'Trop de demandes. Réessayez dans quelques minutes.' }, { status: 429 });

  if (!(await humanCheck(b.captcha, ip))) {
    console.warn('[devis] refusé : vérification anti-robot échouée');
    return NextResponse.json({ error: 'Vérification anti-robot échouée. Rechargez la page et réessayez.' }, { status: 403 });
  }
  // Champ piège rempli : robot, on répond « OK » sans rien enregistrer.
  // Si l'anti-robot Cloudflare est actif et validé, c'est un vrai visiteur (remplissage automatique) : on enregistre.
  if (b.hp && !process.env.TURNSTILE_SECRET_KEY) {
    console.warn('[devis] ignoré : champ piège rempli');
    return NextResponse.json({ ok: true });
  }

  const nom = str(b.nom, 2, 120), ville = str(b.ville, 2, 120), contact = str(b.contact, 5, 160), message = str(b.message, 1, 8000);
  const note = b.note == null || b.note === '' ? null : str(b.note, 1, 2000);
  const okContact = contact && (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact) || contact.replace(/\D/g, '').length >= 8);
  if (!nom || !ville || !okContact || !message || (b.note && !note))
    return NextResponse.json({ error: 'Champs manquants ou invalides' }, { status: 400 });

  const apercu = typeof b.apercu === 'string' && b.apercu.startsWith('<svg') && b.apercu.length <= 200000 ? b.apercu : null;
  const motif = typeof b.motif === 'string' ? b.motif.slice(0, 40) : null;
  const config = b.config && typeof b.config === 'object' ? b.config : null;

  // Envoi automatique du devis sur WhatsApp : la demande est enregistrée avec son numéro, puis le devis part après la réponse
  if (whatsappActif()) {
    const ins = await rest('rpc/devis_inserer', {
      method: 'POST',
      body: JSON.stringify({ p_nom: nom, p_ville: ville, p_contact: contact, p_note: note, p_message: message, p_motif: motif, p_config: config, p_apercu: apercu }),
    });
    const id = ins.ok ? Number(await ins.json()) : NaN;
    if (Number.isFinite(id) && id > 0) {
      after(() => envoyerDevisWhatsapp({ id, nom, ville, contact, motif, config: config as never }));
      return NextResponse.json({ ok: true }, { status: 201 });
    }
    console.error('[devis] enregistrement avec numéro impossible (supabase-whatsapp.sql lancé ?)', ins.status);
  }

  const r = await rest('devis', {
    method: 'POST',
    headers: { Prefer: 'return=minimal' },
    body: JSON.stringify({ nom, ville, contact, note, message, motif, config, apercu }),
  });
  if (!r.ok) {
    console.error('[devis] enregistrement refusé par Supabase', r.status, await r.text().catch(() => ''));
    return NextResponse.json({ error: 'Enregistrement impossible' }, { status: 502 });
  }
  return NextResponse.json({ ok: true }, { status: 201 });
}

export async function GET() {
  const r = await rest('devis?select=*&order=created_at.desc', {}, true);
  if (r.status === 401) return r; // contient l'étape attendue : mot de passe, installation ou code 2FA
  if (!r.ok) return NextResponse.json({ error: 'Lecture impossible' }, { status: 502 });
  return NextResponse.json(await r.json());
}
