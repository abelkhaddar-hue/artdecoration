/* Calcul des estimations de devis à partir de la grille de tarifs de l'atelier (montants en MAD) */

import { EMAIL, WHATSAPP_DISPLAY } from '@/lib/contact';

export type Tarifs = {
  societe: { nom: string; adresse: string; ville: string; tel: string; email: string; ice: string; rc: string; if: string };
  teinte: number;                                                   // prix d'une pièce teinte (HT)
  miroir: { simple: number; bronze: number; dore: number; fume: number }; // prix d'une pièce miroir (HT)
  support: number;                                                  // support HDF brut (non teinté) collé sous chaque miroir (HT)
  decoupe: number;                                                  // supplément par pièce coupée (HT)
  pose: number;                                                     // pose au m² (HT)
  livraisonDefaut: number;                                          // livraison par défaut (HT)
  livraisonVilles: string;                                          // une ville par ligne : « Casablanca = 300 »
  cassePct: number;                                                 // réserve casse en % du prix des pièces
  remiseSeuilM2: number;                                            // remise à partir de X m²
  remisePct: number;
  minimum: number;                                                  // minimum de commande HT
  tvaPct: number;
  acomptePct: number;
  validiteJours: number;
  delai: string;
  conditions: string;
  fournisseur: Fournisseur;                                         // prix d'achat, pour le coût de revient (jamais sur le devis)
  mobilier?: Record<string, number>;                                // notre prix de vente par modèle de mobilier (TTC, MAD)
};

/** Prix fournisseur (HT, MAD) : servent à calculer le coût de revient et la marge de chaque devis. */
export type Fournisseur = {
  panneauPrix: number; panneauTransport: number; panneauPieces: number;   // panneau HDF brut 366 × 200 cm
  cncLot: number; cncPieces: number;                                       // découpe CNC d'un lot
  traitementLot: number; traitementPieces: number;                         // traitement HDF teinte d'un lot
  miroirLot: number; miroirPieces: number;                                 // achat miroir d'un lot
};

export const FOURNISSEUR_DEFAUT: Fournisseur = {
  panneauPrix: 400, panneauTransport: 50, panneauPieces: 56,
  cncLot: 500, cncPieces: 56,
  traitementLot: 1700, traitementPieces: 56,
  miroirLot: 2500, miroirPieces: 51,
};

const par = (prix: number, n: number) => (n > 0 ? prix / n : 0);
/** Coût d'achat d'une pièce teinte et d'une pièce miroir.
    Le miroir n'est jamais posé directement sur le mur : il est contrecollé sur une pièce HDF brute (panneau + CNC, sans traitement). */
export function coutsUnitaires(f: Fournisseur) {
  const panneau = par(f.panneauPrix + f.panneauTransport, f.panneauPieces);
  const cnc = par(f.cncLot, f.cncPieces);
  const traitement = par(f.traitementLot, f.traitementPieces);
  const support = panneau + cnc, miroirSeul = par(f.miroirLot, f.miroirPieces);
  return { panneau, cnc, traitement, support, miroirSeul, teinte: support + traitement, miroir: miroirSeul + support };
}

export const TARIFS_VIDES: Tarifs = {
  societe: { nom: 'Be Interior', adresse: '', ville: '', tel: WHATSAPP_DISPLAY, email: EMAIL, ice: '', rc: '', if: '' },
  teinte: 0, miroir: { simple: 0, bronze: 0, dore: 0, fume: 0 }, support: 34, decoupe: 0, pose: 0,
  livraisonDefaut: 0, livraisonVilles: '', cassePct: 0, remiseSeuilM2: 0, remisePct: 0, minimum: 0,
  tvaPct: 20, acomptePct: 50, validiteJours: 30, delai: '', conditions: '',
  fournisseur: FOURNISSEUR_DEFAUT,
};

/** Coordonnées du devis : une case vide ou un ancien nom de la marque reprend les coordonnées officielles. */
function coordonnees(so: Partial<Tarifs['societe']> | undefined): Tarifs['societe'] {
  const d = TARIFS_VIDES.societe, s = { ...d, ...(so || {}) };
  const nom = (s.nom || '').trim();
  return {
    ...s,
    nom: !nom || /^(art\s*d[ée]co(ration)?|be\s*art)$/i.test(nom) ? d.nom : nom,
    tel: (s.tel || '').trim() || d.tel,
    email: (s.email || '').trim() || d.email,
  };
}

export function avecDefauts(t: Partial<Tarifs> | null | undefined): Tarifs {
  return {
    ...TARIFS_VIDES, ...(t || {}),
    societe: coordonnees(t?.societe),
    miroir: { ...TARIFS_VIDES.miroir, ...(t?.miroir || {}) },
    fournisseur: { ...FOURNISSEUR_DEFAUT, ...(t?.fournisseur || {}) },
  };
}

export type Ligne = { designation: string; qte: number; unite: string; pu: number };
export type Estimation = {
  lignes: Ligne[]; remisePct: number; tvaPct: number; acomptePct: number;
  numero: string; date: string; notes: string; incomplet?: boolean;
  compo?: string;                                                   // version de la composition chiffrée (date de l'ajustement)
};

export type Config = {
  W?: number; H?: number; pieces?: number; miroir?: string | null; forme?: string; largeurPiece?: number; longueurPiece?: number;
  miroirs?: number; teintes?: number; miroirsCoupes?: number; teintesCoupees?: number; langue?: string;
  modifie?: string;                                                 // date de l'ajustement par l'atelier, absente si le client n'a pas été retouché
};

export const FINITIONS: Record<string, string> = { simple: 'miroir simple', bronze: 'miroir bronze', dore: 'miroir doré', fume: 'miroir fumé' };

const r2 = (n: number) => Math.round(n * 100) / 100;

function prixLivraison(t: Tarifs, ville: string) {
  const v = ville.trim().toLowerCase();
  for (const l of t.livraisonVilles.split('\n')) {
    const [nom, prix] = l.split('=').map(x => x.trim());
    if (nom && prix && v && (v.includes(nom.toLowerCase()) || nom.toLowerCase().includes(v))) return Number(prix.replace(',', '.')) || 0;
  }
  return t.livraisonDefaut;
}

/** Estimation initiale d'une demande, d'après sa composition et la grille de tarifs. */
export function estimer(id: number, cfg: Config, ville: string, t: Tarifs): Estimation {
  const W = cfg.W || 0, H = cfg.H || 0, surface = r2((W * H) / 10000);
  const incomplet = cfg.miroirs === undefined;
  const nm = incomplet ? 0 : cfg.miroirs || 0;
  const nt = incomplet ? cfg.pieces || 0 : cfg.teintes || 0;
  const coupes = (cfg.miroirsCoupes || 0) + (cfg.teintesCoupees || 0);
  const fin = cfg.miroir && t.miroir[cfg.miroir as keyof Tarifs['miroir']] !== undefined ? cfg.miroir : 'bronze';
  const pm = t.miroir[fin as keyof Tarifs['miroir']] || 0;
  const taille = cfg.largeurPiece && cfg.longueurPiece ? ` (${cfg.largeurPiece} × ${cfg.longueurPiece} cm)` : '';

  const lignes: Ligne[] = [];
  if (nm) lignes.push({ designation: `Pièces en ${FINITIONS[fin]}${taille}`, qte: nm, unite: 'pièce', pu: pm });
  if (nm && t.support > 0) lignes.push({ designation: `Supports bruts non teintés, contrecollés sous les miroirs${taille}`, qte: nm, unite: 'pièce', pu: t.support });
  lignes.push({ designation: `Pièces teinte assorties au mur${taille}`, qte: nt, unite: 'pièce', pu: t.teinte });
  if (coupes) lignes.push({ designation: 'Découpe sur mesure des pièces de bord', qte: coupes, unite: 'pièce', pu: t.decoupe });
  const piecesHT = nm * (pm + (t.support || 0)) + nt * t.teinte;
  if (t.cassePct > 0) lignes.push({ designation: `Réserve casse et ajustements (${t.cassePct} %)`, qte: 1, unite: 'forfait', pu: Math.round((piecesHT * t.cassePct) / 100) });
  lignes.push({ designation: `Pose sur site (${surface.toLocaleString('fr-FR')} m²)`, qte: surface, unite: 'm²', pu: t.pose });
  lignes.push({ designation: `Livraison${ville ? ` à ${ville}` : ''}`, qte: 1, unite: 'forfait', pu: prixLivraison(t, ville) });

  const sousTotal = lignes.reduce((a, l) => a + totalLigne(l), 0);
  if (t.minimum > 0 && sousTotal < t.minimum)
    lignes.push({ designation: 'Complément minimum de commande', qte: 1, unite: 'forfait', pu: Math.round(t.minimum - sousTotal) });

  const d = new Date();
  return {
    lignes,
    remisePct: t.remiseSeuilM2 > 0 && surface >= t.remiseSeuilM2 ? t.remisePct : 0,
    tvaPct: t.tvaPct, acomptePct: t.acomptePct,
    numero: `DEV-${d.getFullYear()}-${String(id).padStart(4, '0')}`,
    date: d.toISOString().slice(0, 10),
    notes: '', incomplet, ...(cfg.modifie ? { compo: cfg.modifie } : {}),
  };
}

/** Total d'une ligne, arrondi au dirham. */
export const totalLigne = (l: Ligne) => Math.round(r2((Number(l.qte) || 0) * (Number(l.pu) || 0)));

/** Le devis enregistré a-t-il été chiffré avant le dernier ajustement de la composition ? */
export const perime = (e: Estimation | null | undefined, cfg: Config) => Boolean(e && cfg.modifie && e.compo !== cfg.modifie);

/** Refait les lignes avec la nouvelle composition, en gardant la remise, la TVA, l'acompte et la note déjà choisis. */
export function rechiffrer(e: Estimation, id: number, cfg: Config, ville: string, t: Tarifs): Estimation {
  return { ...estimer(id, cfg, ville, t), numero: e.numero, remisePct: e.remisePct, tvaPct: e.tvaPct, acomptePct: e.acomptePct, notes: e.notes };
}

/** Totaux du devis, tous arrondis au dirham : les lignes, la TVA et le TTC s'additionnent exactement. */
export function totaux(e: Estimation) {
  const ht = e.lignes.reduce((a, l) => a + totalLigne(l), 0);
  const remise = Math.round(r2((ht * (e.remisePct || 0)) / 100));
  const htNet = ht - remise;
  const tva = Math.round(r2((htNet * (e.tvaPct || 0)) / 100));
  const ttc = htNet + tva;
  const acompte = Math.round(r2((ttc * (e.acomptePct || 0)) / 100));
  return { ht, remise, htNet, tva, ttc, acompte };
}

/** Montant lisible, ex. « 12 450 MAD », avec centimes seulement s'il y en a (espaces simples, compatibles avec le PDF). */
export function mad(n: number) {
  const v = r2(Number(n) || 0);
  return v.toLocaleString('fr-FR', { minimumFractionDigits: Number.isInteger(v) ? 0 : 2, maximumFractionDigits: 2 }).replace(/[  ]/g, ' ') + ' MAD';
}

/** Coût de revient fournisseur d'une demande : pièces à fabriquer × coût d'achat unitaire (support brut compris sous chaque miroir). */
export function coutRevient(cfg: Config, t: Tarifs) {
  const u = coutsUnitaires(t.fournisseur);
  const incomplet = cfg.miroirs === undefined;
  const nm = incomplet ? 0 : cfg.miroirs || 0;
  const nt = incomplet ? cfg.pieces || 0 : cfg.teintes || 0;
  return { nm, nt, u, total: r2(nm * u.miroir + nt * u.teinte) };
}
