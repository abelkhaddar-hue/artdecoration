/* Envoi automatique du devis PDF au client sur WhatsApp (API WhatsApp Business Platform de Meta).
   Côté serveur uniquement. Inactif tant que WHATSAPP_TOKEN et WHATSAPP_PHONE_ID ne sont pas réglés dans Vercel.
   Meta impose un modèle de message validé à l'avance : voir WHATSAPP-SETUP.md. */
import 'server-only';
import { rest } from '@/lib/supabase';
import { avecDefauts, estimer, totaux, mad, type Config, type Tarifs } from '@/app/(fr)/atelier/devis-calcul';
import { devisPdfOctets, nomFichierDevis } from '@/app/(fr)/atelier/devis-pdf';

const API = 'https://graph.facebook.com/v21.0';
const TOKEN = process.env.WHATSAPP_TOKEN ?? '';
const PHONE_ID = process.env.WHATSAPP_PHONE_ID ?? '';
const TEMPLATE = process.env.WHATSAPP_TEMPLATE || 'devis_beart';
const LANG_FR = process.env.WHATSAPP_TEMPLATE_LANG || 'fr';
const LANG_AR = process.env.WHATSAPP_TEMPLATE_LANG_AR || ''; // modèle en darija (arabe), facultatif

export const whatsappActif = () => Boolean(TOKEN && PHONE_ID);

/** Numéro WhatsApp au format international sans « + » (ex. 212612345678), ou null si ce n'est pas un numéro. */
export function numeroWhatsapp(contact: string): string | null {
  if (contact.includes('@')) return null;
  let d = contact.replace(/[^\d+]/g, '');
  if (d.startsWith('+')) d = d.slice(1);
  else if (d.startsWith('00')) d = d.slice(2);
  else if (/^0[5-7]\d{8}$/.test(d)) d = '212' + d.slice(1);        // numéro marocain 06 / 07 / 05
  d = d.replace(/\D/g, '');
  return /^\d{10,15}$/.test(d) ? d : null;
}

type Demande = { id: number; nom: string; ville: string; contact: string; motif: string | null; config: Config | null };
type Statut = { etat: 'envoye' | 'ignore' | 'erreur'; raison?: string; numero?: string; message_id?: string; total_ttc?: number; at: string };

async function noter(id: number, s: Statut) {
  await rest('rpc/devis_whatsapp', { method: 'POST', body: JSON.stringify({ p_id: id, p_statut: s }) }).catch(() => null);
}

/** Calcule le devis de la demande, crée le PDF et l'envoie au client. Ne lève jamais d'erreur. */
export async function envoyerDevisWhatsapp(d: Demande) {
  const at = new Date().toISOString();
  try {
    if (!whatsappActif()) return; // pas configuré : rien n'est noté, l'atelier envoie à la main
    const to = numeroWhatsapp(d.contact);
    if (!to) return noter(d.id, { etat: 'ignore', raison: 'contact sans numéro de téléphone', at });

    const r = await rest('rpc/tarifs_vente', { method: 'POST', body: '{}' });
    if (!r.ok) return noter(d.id, { etat: 'erreur', raison: 'tarifs illisibles (script supabase-whatsapp.sql lancé ?)', at });
    const tarifs: Tarifs = avecDefauts(await r.json());
    const cfg = d.config || {};
    const e = estimer(d.id, cfg, d.ville, tarifs);
    const T = totaux(e);
    if (!(T.ttc > 0)) return noter(d.id, { etat: 'ignore', raison: 'tarifs non renseignés (total à 0)', at });

    // 1. Le PDF est déposé chez WhatsApp
    const pdf = await devisPdfOctets(e, tarifs, { nom: d.nom, ville: d.ville, contact: d.contact, motif: d.motif, config: cfg, apercu: null });
    const fichier = nomFichierDevis(e, d);
    const form = new FormData();
    form.append('messaging_product', 'whatsapp');
    form.append('type', 'application/pdf');
    form.append('file', new Blob([pdf], { type: 'application/pdf' }), fichier);
    const up = await fetch(`${API}/${PHONE_ID}/media`, { method: 'POST', headers: { Authorization: `Bearer ${TOKEN}` }, body: form });
    const upJ = await up.json().catch(() => ({}));
    if (!up.ok || !upJ.id) return noter(d.id, { etat: 'erreur', raison: `dépôt du PDF refusé : ${upJ?.error?.message || up.status}`, at });

    // 2. Message à partir du modèle validé par Meta : en-tête = le PDF, texte = nom, n° de devis, total TTC
    const darija = (cfg as { langue?: string }).langue === 'darija' && LANG_AR;
    const total = mad(T.ttc);
    const send = await fetch(`${API}/${PHONE_ID}/messages`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messaging_product: 'whatsapp', to, type: 'template',
        template: {
          name: TEMPLATE, language: { code: darija ? LANG_AR : LANG_FR },
          components: [
            { type: 'header', parameters: [{ type: 'document', document: { id: upJ.id, filename: fichier } }] },
            { type: 'body', parameters: [{ type: 'text', text: d.nom.slice(0, 60) }, { type: 'text', text: e.numero }, { type: 'text', text: total }] },
          ],
        },
      }),
    });
    const sJ = await send.json().catch(() => ({}));
    if (!send.ok) return noter(d.id, { etat: 'erreur', raison: `envoi refusé : ${sJ?.error?.message || send.status}`, numero: to, at });
    return noter(d.id, { etat: 'envoye', numero: to, message_id: sJ?.messages?.[0]?.id, total_ttc: T.ttc, at });
  } catch (err) {
    console.error('[whatsapp] envoi du devis impossible', err);
    return noter(d.id, { etat: 'erreur', raison: 'erreur inattendue', at });
  }
}
