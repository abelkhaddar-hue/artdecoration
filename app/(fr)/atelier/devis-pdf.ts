/* Génération du devis PDF (A4) dans le navigateur de l'atelier, sans envoi des données ailleurs */
import { type Estimation, type Tarifs, type Config, totaux, mad } from './devis-calcul';

type Client = { nom: string; ville: string; contact: string; motif: string | null; config: Config | null; apercu: string | null };

// Les polices standard du PDF ne gèrent pas certains caractères typographiques : on les remplace
const txt = (s: string) => String(s ?? '').replace(/[’‘]/g, "'").replace(/[“”«»]/g, '"').replace(/[  ]/g, ' ').replace(/…/g, '...');
const dateFr = (iso: string) => new Date(iso + 'T12:00:00').toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });

async function svgEnPng(svg: string, w: number, h: number): Promise<string | null> {
  try {
    const img = new Image();
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    await img.decode();
    const c = document.createElement('canvas');
    c.width = w * 3; c.height = h * 3;
    const g = c.getContext('2d');
    if (!g) return null;
    g.fillStyle = '#F3F0E7'; g.fillRect(0, 0, c.width, c.height);
    const k = Math.min(c.width / img.width, c.height / img.height);
    g.drawImage(img, (c.width - img.width * k) / 2, (c.height - img.height * k) / 2, img.width * k, img.height * k);
    return c.toDataURL('image/png');
  } catch { return null; }
}

/** Construit le devis PDF (navigateur ou serveur). Sur le serveur, passer apercu: null (pas de dessin du mur). */
async function construireDevis(e: Estimation, t: Tarifs, c: Client) {
  const { jsPDF } = await import('jspdf');
  const { default: autoTable } = await import('jspdf-autotable');
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const L = 18, R = 192, ink: [number, number, number] = [21, 19, 17], muted: [number, number, number] = [107, 102, 94], bronze: [number, number, number] = [178, 138, 82];
  const so = t.societe;

  // En-tête société
  doc.setFont('helvetica', 'bold'); doc.setFontSize(18); doc.setTextColor(...ink);
  doc.text(txt(so.nom || 'BeART'), L, 22);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(...muted);
  const coord = [so.adresse, so.ville, so.tel && `Tél. ${so.tel}`, so.email].filter(Boolean).map(x => txt(String(x)));
  coord.forEach((l, i) => doc.text(l, L, 28 + i * 4.5));

  // Bloc devis
  doc.setFont('helvetica', 'bold'); doc.setFontSize(22); doc.setTextColor(...bronze);
  doc.text('DEVIS', R, 22, { align: 'right' });
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(...ink);
  const fin = new Date(e.date + 'T12:00:00'); fin.setDate(fin.getDate() + (t.validiteJours || 30));
  [`N° ${e.numero}`, `Date : ${dateFr(e.date)}`, `Valable jusqu'au ${dateFr(fin.toISOString().slice(0, 10))}`].forEach((l, i) => doc.text(txt(l), R, 28 + i * 4.5, { align: 'right' }));

  // Client et projet
  let y = 52;
  doc.setDrawColor(230, 224, 213); doc.setFillColor(247, 243, 236);
  doc.roundedRect(L, y, 84, 30, 2, 2, 'F'); doc.roundedRect(108, y, 84, 30, 2, 2, 'F');
  doc.setFont('helvetica', 'bold'); doc.setFontSize(8); doc.setTextColor(...muted);
  doc.text('CLIENT', L + 4, y + 6); doc.text('PROJET', 112, y + 6);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(10); doc.setTextColor(...ink);
  [c.nom, c.ville, c.contact].forEach((l, i) => doc.text(txt(l), L + 4, y + 13 + i * 5.5));
  const cfg = c.config || {};
  const surf = cfg.W && cfg.H ? Math.round(cfg.W * cfg.H / 100) / 100 : 0;
  const projet = [
    `Habillage mural ${cfg.W ?? '?'} x ${cfg.H ?? '?'} cm`,
    `Surface : ${surf.toLocaleString('fr-FR')} m²`,
    `${cfg.pieces ?? '?'} pièces${c.motif ? ` · motif ${c.motif}` : ''}`,
  ];
  projet.forEach((l, i) => doc.text(txt(l), 112, y + 13 + i * 5.5));
  if (c.apercu) {
    const png = await svgEnPng(c.apercu, 22, 22);
    if (png) doc.addImage(png, 'PNG', 166, y + 4, 22, 22);
  }

  // Lignes
  y += 38;
  autoTable(doc, {
    startY: y, margin: { left: L, right: 210 - R },
    head: [['Désignation', 'Qté', 'Unité', 'Prix unit. HT', 'Total HT']],
    body: e.lignes.map(l => [txt(l.designation), String(Number(l.qte).toLocaleString('fr-FR')), txt(l.unite), txt(mad(l.pu)), txt(mad(l.qte * l.pu))]),
    styles: { font: 'helvetica', fontSize: 9, textColor: ink, cellPadding: 2.5, lineColor: [230, 224, 213], lineWidth: 0.1 },
    headStyles: { fillColor: [21, 19, 17], textColor: [251, 249, 245], fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [251, 249, 245] },
    columnStyles: { 1: { halign: 'right', cellWidth: 16 }, 2: { cellWidth: 18 }, 3: { halign: 'right', cellWidth: 32 }, 4: { halign: 'right', cellWidth: 32 } },
  });
  // @ts-expect-error : propriété ajoutée par jspdf-autotable
  y = (doc.lastAutoTable?.finalY ?? y) + 8;

  // Totaux
  const T = totaux(e);
  const rows: [string, string, boolean?][] = [['Total HT', mad(T.ht)]];
  if (T.remise) rows.push([`Remise ${e.remisePct} %`, '- ' + mad(T.remise)], ['Total HT après remise', mad(T.htNet)]);
  rows.push([`TVA ${e.tvaPct} %`, mad(T.tva)], ['Total TTC', mad(T.ttc), true]);
  if (e.acomptePct) rows.push([`Acompte à la commande (${e.acomptePct} %)`, mad(T.acompte)]);
  rows.forEach(([k, v, fort]) => {
    if (y > 270) { doc.addPage(); y = 20; }
    doc.setFont('helvetica', fort ? 'bold' : 'normal'); doc.setFontSize(fort ? 12 : 10);
    doc.setTextColor(...(fort ? bronze : ink));
    doc.text(txt(k), 100, y); doc.text(txt(v), R, y, { align: 'right' }); y += fort ? 7 : 5.5;
  });

  // Conditions
  y += 4;
  const infos = [
    t.delai && `Délai de fabrication et de pose : ${t.delai}.`,
    'Les couleurs (mur et miroir) sont confirmées ensemble avant fabrication, sur nuancier physique.',
    t.conditions, e.notes,
  ].filter(Boolean).map(x => txt(String(x)));
  doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(...muted);
  for (const p of infos) {
    const lines = doc.splitTextToSize(p, R - L);
    if (y + lines.length * 4 > 280) { doc.addPage(); y = 20; }
    doc.text(lines, L, y); y += lines.length * 4 + 2;
  }
  if (y > 255) { doc.addPage(); y = 20; }
  doc.setTextColor(...ink); doc.setFontSize(9);
  doc.text('Bon pour accord (date et signature) :', L, Math.max(y + 6, 250));

  // Pied de page légal sur chaque page
  const pied = [so.nom, so.ice && `ICE ${so.ice}`, so.rc && `RC ${so.rc}`, so.if && `IF ${so.if}`].filter(Boolean).join(' · ');
  const n = doc.getNumberOfPages();
  for (let i = 1; i <= n; i++) {
    doc.setPage(i); doc.setFontSize(7.5); doc.setTextColor(...muted);
    doc.text(txt(pied), 105, 289, { align: 'center' });
    doc.text(`${i} / ${n}`, R, 289, { align: 'right' });
  }

  return doc;
}

export const nomFichierDevis = (e: Estimation, c: { nom: string }) => `${e.numero}-${txt(c.nom).replace(/[^\w-]+/g, '-')}.pdf`;

export async function telechargerDevis(e: Estimation, t: Tarifs, c: Client, apercu = false): Promise<string | void> {
  const doc = await construireDevis(e, t, c);
  if (apercu) return doc.output('datauristring'); // aperçu sans téléchargement (tests)
  doc.save(nomFichierDevis(e, c));
}

/** Devis PDF en octets, pour l'envoi automatique sur WhatsApp (côté serveur). */
export async function devisPdfOctets(e: Estimation, t: Tarifs, c: Client): Promise<ArrayBuffer> {
  const doc = await construireDevis(e, t, { ...c, apercu: null });
  return doc.output('arraybuffer');
}

/** Devis PDF prêt à partager (navigateur) : utilisé pour l'envoyer en pièce jointe sur WhatsApp. */
export async function devisPdfFichier(e: Estimation, t: Tarifs, c: Client): Promise<File> {
  const doc = await construireDevis(e, t, c);
  return new File([doc.output('blob')], nomFichierDevis(e, c), { type: 'application/pdf' });
}
