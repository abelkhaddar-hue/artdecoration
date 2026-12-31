/* Génération du devis PDF (A4) dans le navigateur de l'atelier, sans envoi des données ailleurs */
import { type Estimation, type Tarifs, type Config, totaux, totalLigne, mad } from './devis-calcul';
import { INSTAGRAM, SITE } from '@/lib/contact';

type Client = { nom: string; ville: string; contact: string; motif: string | null; config: Config | null; apercu: string | null };

// Les polices standard du PDF ne gèrent pas certains caractères typographiques : on les remplace
const txt = (s: string) => String(s ?? '').replace(/[’‘]/g, "'").replace(/[“”«»]/g, '"').replace(/[  ]/g, ' ').replace(/…/g, '...');
const dateFr = (iso: string) => new Date(iso + 'T12:00:00').toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });

async function svgEnPng(svg: string, w: number, h: number, fond = '#F3F0E7'): Promise<string | null> {
  try {
    const img = new Image();
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    await img.decode();
    const c = document.createElement('canvas');
    c.width = w * 3; c.height = h * 3;
    const g = c.getContext('2d');
    if (!g) return null;
    g.fillStyle = fond; g.fillRect(0, 0, c.width, c.height);
    const k = Math.min(c.width / img.width, c.height / img.height);
    g.drawImage(img, (c.width - img.width * k) / 2, (c.height - img.height * k) / 2, img.width * k, img.height * k);
    return c.toDataURL('image/png');
  } catch { return null; }
}

/** Symbole de la marque, en image nette pour l'en-tête. */
async function logoPng(): Promise<string | null> {
  try {
    const r = await fetch('/logo-mark.svg');
    if (!r.ok) return null;
    return await svgEnPng((await r.text()).replace('<svg ', '<svg width="448" height="598" '), 112, 149.5, '#FFFFFF');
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
  const logo = await logoPng();
  if (logo) doc.addImage(logo, 'PNG', L, 15, 15, 20);
  const X = logo ? L + 20 : L;
  doc.setFont('helvetica', 'bold'); doc.setFontSize(18); doc.setTextColor(...ink);
  doc.text(txt(so.nom || 'Be Interior'), X, 21);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(...muted);
  const coord = [[so.adresse, so.ville].filter(Boolean).join(', '), so.tel && `Tél. et WhatsApp : ${so.tel}`, so.email, SITE]
    .filter(Boolean).flatMap(x => doc.splitTextToSize(txt(String(x)), 92) as string[]);
  coord.slice(0, 5).forEach((l, i) => doc.text(l, X, 27 + i * 4.5));

  // Bloc devis
  doc.setFont('helvetica', 'bold'); doc.setFontSize(22); doc.setTextColor(...bronze);
  doc.text('DEVIS', R, 22, { align: 'right' });
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(...ink);
  const fin = new Date(e.date + 'T12:00:00'); fin.setDate(fin.getDate() + (t.validiteJours || 30));
  [`N° ${e.numero}`, `Date : ${dateFr(e.date)}`, `Valable jusqu'au ${dateFr(fin.toISOString().slice(0, 10))}`].forEach((l, i) => doc.text(txt(l), R, 28 + i * 4.5, { align: 'right' }));

  // Client et projet
  let y = 52;
  doc.setDrawColor(230, 224, 213); doc.setFillColor(247, 243, 236);
  doc.roundedRect(L, y, 84, 38, 2, 2, 'F'); doc.roundedRect(108, y, 84, 38, 2, 2, 'F');
  doc.setFont('helvetica', 'bold'); doc.setFontSize(8); doc.setTextColor(...muted);
  doc.text('CLIENT', L + 4, y + 6); doc.text('PROJET', 112, y + 6);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(10); doc.setTextColor(...ink);
  [c.nom, c.ville, c.contact].forEach((l, i) => doc.text(txt(l), L + 4, y + 13 + i * 5.5));
  const cfg = c.config || {};
  const surf = cfg.W && cfg.H ? Math.round(cfg.W * cfg.H / 100) / 100 : 0;
  const projet = [
    'Habillage mural',
    `${cfg.W ?? '?'} x ${cfg.H ?? '?'} cm`,
    `Surface : ${surf.toLocaleString('fr-FR')} m²`,
    `${cfg.pieces ?? '?'} pièces${c.motif ? ` · motif ${c.motif}` : ''}`,
  ];
  projet.forEach((l, i) => doc.text(txt(l), 112, y + 13 + i * 5.5));
  // Miniature : vue 3D du mur du client, ou plan à plat si la 3D n'est pas disponible
  if (c.apercu) {
    const { mur3dImage } = await import('@/lib/mur3d');
    const vue = mur3dImage(c.apercu, 720, 816);
    if (vue) doc.addImage(vue, 'JPEG', 160, y + 2, 30, 34);
    else {
      const png = await svgEnPng(c.apercu, 30, 34);
      if (png) doc.addImage(png, 'PNG', 160, y + 2, 30, 34);
    }
  }

  // Lignes
  y += 46;
  const exonere = !e.tvaPct; // société exonérée de TVA : ni HT, ni TTC
  autoTable(doc, {
    startY: y, margin: { left: L, right: 210 - R },
    head: [exonere ? ['Désignation', 'Qté', 'Unité', 'Prix unit.', 'Total'] : ['Désignation', 'Qté', 'Unité', 'Prix unit. HT', 'Total HT']],
    body: e.lignes.map(l => [txt(l.designation), String(Number(l.qte).toLocaleString('fr-FR')), txt(l.unite), txt(mad(l.pu)), txt(mad(totalLigne(l)))]),
    styles: { font: 'helvetica', fontSize: 9, textColor: ink, cellPadding: 2.5, lineColor: [230, 224, 213], lineWidth: 0.1 },
    headStyles: { fillColor: [21, 19, 17], textColor: [251, 249, 245], fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [251, 249, 245] },
    columnStyles: { 1: { halign: 'right', cellWidth: 16 }, 2: { cellWidth: 18 }, 3: { halign: 'right', cellWidth: 32 }, 4: { halign: 'right', cellWidth: 32 } },
  });
  // @ts-expect-error : propriété ajoutée par jspdf-autotable
  y = (doc.lastAutoTable?.finalY ?? y) + 8;

  // Totaux
  const T = totaux(e);
  const rows: [string, string, boolean?][] = [];
  if (!exonere) rows.push(['Total HT', mad(T.ht)]);
  else if (T.remise) rows.push(['Sous-total', mad(T.ht)]);
  if (T.remise) rows.push([`Remise ${e.remisePct} %`, '- ' + mad(T.remise)]);
  if (T.remise && !exonere) rows.push(['Total HT après remise', mad(T.htNet)]);
  if (!exonere) rows.push([`TVA ${e.tvaPct} %`, mad(T.tva)]);
  rows.push([exonere ? 'Total' : 'Total TTC', mad(T.ttc), true]);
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
    exonere && 'Exonéré de TVA.', t.conditions, e.notes,
  ].filter(Boolean).map(x => txt(String(x)));
  doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(...muted);
  for (const p of infos) {
    const lines = doc.splitTextToSize(p, R - L);
    if (y + lines.length * 4 > 276) { doc.addPage(); y = 20; }
    doc.text(lines, L, y); y += lines.length * 4 + 2;
  }

  // Pied de page sur chaque page : coordonnées, puis mentions légales de la société
  const contact = [so.tel, so.email, SITE, `Instagram ${INSTAGRAM}`].filter(Boolean).join('  ·  ');
  const pied = [so.nom, [so.adresse, so.ville].filter(Boolean).join(', '), so.ice && `ICE ${so.ice}`, so.rc && `RC ${so.rc}`, so.if && `IF ${so.if}`].filter(Boolean).join(' · ');
  const n = doc.getNumberOfPages();
  for (let i = 1; i <= n; i++) {
    doc.setPage(i);
    doc.setFont('helvetica', 'normal'); doc.setDrawColor(230, 224, 213); doc.setLineWidth(0.2); doc.line(L, 279, R, 279);
    doc.setFontSize(8); doc.setTextColor(...ink); doc.text(txt(contact), 105, 284, { align: 'center' });
    doc.setFontSize(7.5); doc.setTextColor(...muted);
    (doc.splitTextToSize(txt(pied), 150) as string[]).slice(0, 2).forEach((l, k) => doc.text(l, 105, 288.5 + k * 3.5, { align: 'center' }));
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


/** Devis PDF prêt à partager (navigateur) : utilisé pour l'envoyer en pièce jointe sur WhatsApp. */
export async function devisPdfFichier(e: Estimation, t: Tarifs, c: Client): Promise<File> {
  const doc = await construireDevis(e, t, c);
  return new File([doc.output('blob')], nomFichierDevis(e, c), { type: 'application/pdf' });
}
