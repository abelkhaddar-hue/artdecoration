/* Envoi du devis PDF au client sur WhatsApp, déclenché par l'atelier (bouton « Envoyer sur WhatsApp »).
   Côté serveur uniquement. Si WHATSAPP_TOKEN et WHATSAPP_PHONE_ID sont réglés dans Vercel, le PDF part directement
   par l'API WhatsApp Business Platform de Meta (modèle validé : voir WHATSAPP-SETUP.md).
   Sinon, l'atelier télécharge le PDF et ouvre la discussion WhatsApp avec le message prêt. */
import 'server-only';
import { totaux, mad, type Config, type Estimation, type Tarifs } from '@/app/(fr)/atelier/devis-calcul';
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

type Client = { nom: string; ville: string; contact: string; motif: string | null; config: Config | null };
export type Resultat = { ok: boolean; raison?: string; numero?: string; message_id?: string; total_ttc?: number };

/** Crée le PDF du devis et l'envoie au client par l'API WhatsApp. Ne lève jamais d'erreur. */
export async function envoyerDevisPdf(e: Estimation, tarifs: Tarifs, c: Client): Promise<Resultat> {
  try {
    const to = numeroWhatsapp(c.contact);
    if (!to) return { ok: false, raison: 'le contact du client n’est pas un numéro de téléphone' };
    const T = totaux(e);
    if (!(T.ttc > 0)) return { ok: false, raison: 'le devis est à 0 : remplissez les tarifs ou les lignes' };

    // 1. Le PDF est déposé chez WhatsApp
    const pdf = await devisPdfOctets(e, tarifs, { ...c, apercu: null });
    const fichier = nomFichierDevis(e, c);
    const form = new FormData();
    form.append('messaging_product', 'whatsapp');
    form.append('type', 'application/pdf');
    form.append('file', new Blob([pdf], { type: 'application/pdf' }), fichier);
    const up = await fetch(`${API}/${PHONE_ID}/media`, { method: 'POST', headers: { Authorization: `Bearer ${TOKEN}` }, body: form });
    const upJ = await up.json().catch(() => ({}));
    if (!up.ok || !upJ.id) return { ok: false, raison: `dépôt du PDF refusé par WhatsApp : ${upJ?.error?.message || up.status}` };

    // 2. Message à partir du modèle validé par Meta : en-tête = le PDF, texte = nom, n° de devis, total TTC
    const darija = (c.config as { langue?: string } | null)?.langue === 'darija' && LANG_AR;
    const send = await fetch(`${API}/${PHONE_ID}/messages`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messaging_product: 'whatsapp', to, type: 'template',
        template: {
          name: TEMPLATE, language: { code: darija ? LANG_AR : LANG_FR },
          components: [
            { type: 'header', parameters: [{ type: 'document', document: { id: upJ.id, filename: fichier } }] },
            { type: 'body', parameters: [{ type: 'text', text: c.nom.slice(0, 60) }, { type: 'text', text: e.numero }, { type: 'text', text: mad(T.ttc) }] },
          ],
        },
      }),
    });
    const sJ = await send.json().catch(() => ({}));
    if (!send.ok) return { ok: false, raison: `envoi refusé par WhatsApp : ${sJ?.error?.message || send.status}`, numero: to };
    return { ok: true, numero: to, message_id: sJ?.messages?.[0]?.id, total_ttc: T.ttc };
  } catch (err) {
    console.error('[whatsapp] envoi du devis impossible', err);
    return { ok: false, raison: 'erreur inattendue' };
  }
}
