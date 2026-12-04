/* Calcul des estimations de devis à partir de la grille de tarifs de l'atelier (montants en MAD) */

export type Tarifs = {
  societe: { nom: string; adresse: string; ville: string; tel: string; email: string; ice: string; rc: string; if: string };
  teinte: number;                                                   // prix d'une pièce teinte (HT)
  miroir: { simple: number; bronze: number; dore: number; fume: number }; // prix d'une pièce miroir (HT)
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
};

export const TARIFS_VIDES: Tarifs = {
  societe: { nom: 'ArtDeco', adresse: '', ville: '', tel: '+212 6 70 46 65 38', email: '', ice: '', rc: '', if: '' },
  teinte: 0, miroir: { simple: 0, bronze: 0, dore: 0, fume: 0 }, decoupe: 0, pose: 0,
  livraisonDefaut: 0, livraisonVilles: '', cassePct: 0, remiseSeuilM2: 0, remisePct: 0, minimum: 0,
  tvaPct: 20, acomptePct: 50, validiteJours: 30, delai: '', conditions: '',
};

export function avecDefauts(t: Partial<Tarifs> | null | undefined): Tarifs {
  return {
    ...TARIFS_VIDES, ...(t || {}),
    societe: { ...TARIFS_VIDES.societe, ...(t?.societe || {}) },
    miroir: { ...TARIFS_VIDES.miroir, ...(t?.miroir || {}) },
  };
}

export type Ligne = { designation: string; qte: number; unite: string; pu: number };
export type Estimation = {
  lignes: Ligne[]; remisePct: number; tvaPct: number; acomptePct: number;
  numero: string; date: string; notes: string; incomplet?: boolean;
};

export type Config = {
  W?: number; H?: number; pieces?: number; miroir?: string | null; forme?: string; largeurPiece?: number; longueurPiece?: number;
  miroirs?: number; teintes?: number; miroirsCoupes?: number; teintesCoupees?: number; langue?: string;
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
  lignes.push({ designation: `Pièces teinte assorties au mur${taille}`, qte: nt, unite: 'pièce', pu: t.teinte });
  if (coupes) lignes.push({ designation: 'Découpe sur mesure des pièces de bord', qte: coupes, unite: 'pièce', pu: t.decoupe });
  const piecesHT = nm * pm + nt * t.teinte;
  if (t.cassePct > 0) lignes.push({ designation: `Réserve casse et ajustements (${t.cassePct} %)`, qte: 1, unite: 'forfait', pu: r2((piecesHT * t.cassePct) / 100) });
  lignes.push({ designation: `Pose sur site (${surface.toLocaleString('fr-FR')} m²)`, qte: surface, unite: 'm²', pu: t.pose });
  lignes.push({ designation: `Livraison${ville ? ` à ${ville}` : ''}`, qte: 1, unite: 'forfait', pu: prixLivraison(t, ville) });

  const sousTotal = lignes.reduce((a, l) => a + l.qte * l.pu, 0);
  if (t.minimum > 0 && sousTotal < t.minimum)
    lignes.push({ designation: 'Complément minimum de commande', qte: 1, unite: 'forfait', pu: r2(t.minimum - sousTotal) });

  const d = new Date();
  return {
    lignes,
    remisePct: t.remiseSeuilM2 > 0 && surface >= t.remiseSeuilM2 ? t.remisePct : 0,
    tvaPct: t.tvaPct, acomptePct: t.acomptePct,
    numero: `DEV-${d.getFullYear()}-${String(id).padStart(4, '0')}`,
    date: d.toISOString().slice(0, 10),
    notes: '', incomplet,
  };
}

export function totaux(e: Estimation) {
  const ht = r2(e.lignes.reduce((a, l) => a + (Number(l.qte) || 0) * (Number(l.pu) || 0), 0));
  const remise = r2((ht * (e.remisePct || 0)) / 100);
  const htNet = r2(ht - remise);
  const tva = r2((htNet * (e.tvaPct || 0)) / 100);
  const ttc = r2(htNet + tva);
  const acompte = r2((ttc * (e.acomptePct || 0)) / 100);
  return { ht, remise, htNet, tva, ttc, acompte };
}

/** Montant lisible, ex. « 12 450,00 MAD » (espaces simples, compatibles avec le PDF). */
export function mad(n: number) {
  return (Number(n) || 0).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace(/[  ]/g, ' ') + ' MAD';
}
