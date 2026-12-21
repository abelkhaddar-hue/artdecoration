/* Fiche technique d'installation (PDF A4 paysage) générée dans le navigateur de l'admin.
   Reçoit les mesures calculées par le moteur (en cm) et produit : croquis coté, données de pose,
   position des colonnes, séquence des pièces par colonne et liste de débit. */

const f1 = x => (Math.round(x * 10) / 10).toLocaleString('fr-FR', { maximumFractionDigits: 1 }).replace(/[  ]/g, ' ');
const cm = x => `${f1(x)} cm`;
const txt = s => String(s ?? '').replace(/[’‘]/g, "'").replace(/[“”«»]/g, '"').replace(/[  ]/g, ' ').replace(/…/g, '...').replace(/≈/g, '~');

async function svgEnPng(svg, wPx, hPx) {
  const img = new Image();
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  await img.decode();
  const c = document.createElement('canvas');
  c.width = wPx; c.height = hPx;
  const g = c.getContext('2d');
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, wPx, hPx);
  g.drawImage(img, 0, 0, wPx, hPx);
  return c.toDataURL('image/jpeg', 0.9);
}

/**
 * @param {object} d données du mur
 *  W,H, mx (marge gauche/droite réelle), my, restY, gx, gy, w, L, n, cols, offset (%), minCut,
 *  forme, miroir, teinte, mur, motif, motifNote, avecMiroir, svg (plan à plat, viewBox W×H),
 *  pieces [{c,r,x,y,vis,cut,mir}], debit [{len,mir,cut,q}], nbMiroirs, nbTeintes, coupesM, coupesT
 */
export async function ficheTechnique(d) {
  const { jsPDF } = await import('jspdf');
  const { default: autoTable } = await import('jspdf-autotable');
  const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'landscape' });
  const ink = [21, 19, 17], muted = [107, 102, 94], bronze = [178, 138, 82], line = [230, 224, 213], cote = [190, 60, 40];
  const PW = 297, M = 14;
  const date = new Date().toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });
  const ref = `${d.motif}-${d.W}x${d.H}`;
  const top = d.my, bas = d.H - d.my;

  const entete = (titre) => {
    doc.setFont('helvetica', 'bold'); doc.setFontSize(15); doc.setTextColor(...ink);
    doc.text(txt(titre), M, 16);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(...muted);
    doc.text(txt(`Pieces of Art · Réf. ${ref} · ${date}`), PW - M, 16, { align: 'right' });
    doc.setDrawColor(...line); doc.setLineWidth(0.3); doc.line(M, 20, PW - M, 20);
  };

  /* ---------- Page 1 : croquis coté + données de pose ---------- */
  entete("Fiche technique d'installation");

  // ---- Vue d'ensemble (à gauche) ----
  const zx = M + 12, zy = 36, zw = 112, zh = 146;
  const k = Math.min(zw / d.W, zh / d.H);                     // mm par cm
  const ww = d.W * k, wh = d.H * k;
  const ox = zx + (zw - ww) / 2, oy = zy;
  const ech = Math.max(1, Math.round(10 / k));
  const px = Math.min(1800, Math.round(ww * 12)), py = Math.round(px * d.H / d.W);
  try { doc.addImage(await svgEnPng(d.svg, px, py), 'JPEG', ox, oy, ww, wh); } catch { /* croquis sans fond */ }
  doc.setDrawColor(...ink); doc.setLineWidth(0.35); doc.rect(ox, oy, ww, wh);

  const colX = [...new Set(d.pieces.map(p => p.c))].sort((a, b) => a - b).map(c => ({ c, x: d.pieces.find(p => p.c === c).x }));
  const c0 = colX[0], c1 = colX[1];
  const col1 = d.pieces.filter(p => p.c === c0.c).sort((a, b) => a.y - b.y);
  const pr = col1.find(p => !p.cut) || col1[0];
  const debut = pr ? Math.max(pr.y, top) : top;

  // Outils de cotation, pour un repère (origine en mm, échelle s mm/cm)
  const outils = (bx, by, s) => {
    const X = v => bx + v * s, Y = v => by + v * s;
    const tic = (x, y, h) => h ? doc.line(x, y - 1.1, x, y + 1.1) : doc.line(x - 1.1, y, x + 1.1, y);
    const style = () => { doc.setDrawColor(...cote); doc.setTextColor(...cote); doc.setFontSize(6.2); doc.setLineWidth(0.2); };
    return {
      X, Y,
      h: (a, b, y, label, dy = -1) => { style(); doc.line(X(a), y, X(b), y); tic(X(a), y, 1); tic(X(b), y, 1);
        const etroit = doc.getTextWidth(txt(label)) > Math.abs(X(b) - X(a)) - 0.6;   // libellé trop large : on le monte d'une ligne
        doc.text(txt(label), (X(a) + X(b)) / 2, y + (etroit ? (dy < 0 ? dy - 2.6 : dy + 2.6) : dy), { align: 'center' }); },
      v: (a, b, x, label, dx = -1) => { style(); doc.line(x, Y(a), x, Y(b)); tic(x, Y(a), 0); tic(x, Y(b), 0); doc.text(txt(label), x + dx, (Y(a) + Y(b)) / 2, { align: 'center', angle: 90 }); },
      rv: (v, y1, y2) => { doc.setDrawColor(225, 170, 160); doc.setLineWidth(0.15); doc.setLineDashPattern([0.6, 0.6], 0); doc.line(X(v), y1, X(v), y2); doc.setLineDashPattern([], 0); },
      rh: (v, x1, x2) => { doc.setDrawColor(225, 170, 160); doc.setLineWidth(0.15); doc.setLineDashPattern([0.6, 0.6], 0); doc.line(x1, Y(v), x2, Y(v)); doc.setLineDashPattern([], 0); },
    };
  };
  const G = outils(ox, oy, k);
  G.h(0, d.W, oy - 6, `${cm(d.W)}`);
  G.v(0, d.H, ox - 5, `${cm(d.H)}`);
  // Numéros de colonnes
  const pas = Math.max(1, Math.ceil(colX.length / Math.max(1, Math.floor(ww / 4.2))));
  doc.setFontSize(5.8); doc.setTextColor(...muted);
  colX.forEach(({ c, x }, i) => { if (i % pas === 0 || i === colX.length - 1) doc.text(String(c + 1), G.X(x + d.w / 2), oy - 1.6, { align: 'center' }); });
  // Zone du détail
  const rx1 = Math.min(d.W, c1 ? c1.x + d.w + Math.min(d.gx, 6) : c0.x + d.w + Math.min(d.mx, 6));
  const ry1 = Math.min(d.H, debut + 2 * d.L + d.gy + Math.min(d.L * 0.35, 25));
  doc.setDrawColor(...bronze); doc.setLineWidth(0.4); doc.rect(ox, oy, rx1 * k, ry1 * k);
  doc.setFontSize(6.5); doc.setTextColor(...bronze); doc.text('A', ox + rx1 * k + 1, oy + ry1 * k);
  doc.setFontSize(7); doc.setTextColor(...muted);
  doc.text(txt('Vue d\'ensemble, de face'), zx, oy + wh + 6);
  doc.setFontSize(6.5);
  doc.text(txt(`Échelle ~1:${ech}. Colonnes numérotées de gauche à droite.`), zx, oy + wh + 10);

  // ---- Détail A : coin haut gauche, toutes les cotes de pose ----
  const dx = 140, dy = 36, dw = 62, dh = 146;
  const kd = Math.min((dw - 12) / rx1, (dh - 26) / ry1);
  const bx = dx + 12, by = dy + 14;
  const D = outils(bx, by, kd);
  doc.saveGraphicsState();
  doc.rect(bx, by, rx1 * kd, ry1 * kd, null); doc.clip(); doc.discardPath();
  doc.setFillColor(d.teinteHex === '#ffffff' ? '#f7f5f0' : '#FBF9F5'); doc.rect(bx, by, rx1 * kd, ry1 * kd, 'F');
  d.pieces.filter(p => p.x < rx1 && p.y < ry1 && p.y + d.L > 0).forEach(p => {
    const y0 = Math.max(p.y, top), y1 = Math.min(p.y + d.L, bas);
    doc.setFillColor(p.mir ? d.miroirHex : d.teinteHex); doc.setDrawColor(...ink); doc.setLineWidth(0.15);
    const r = Math.min(d.w / 2, (y1 - y0) / 2) * kd * (d.rond ? 1 : 0.25);
    doc.roundedRect(D.X(p.x), D.Y(y0), d.w * kd, (y1 - y0) * kd, r, r, 'FD');
  });
  doc.setDrawColor(150, 140, 125); doc.setLineWidth(0.15); doc.setLineDashPattern([1, 0.8], 0);
  doc.line(bx, D.Y(top), bx + rx1 * kd, D.Y(top)); doc.setLineDashPattern([], 0);
  doc.restoreGraphicsState();
  doc.setDrawColor(...ink); doc.setLineWidth(0.35);
  doc.line(bx, by, bx + rx1 * kd, by); doc.line(bx, by, bx, by + ry1 * kd);   // bords du mur (haut et gauche)
  doc.setFontSize(7); doc.setTextColor(...bronze); doc.setFont('helvetica', 'bold');
  doc.text(txt('Détail A · coin haut gauche'), dx, dy - 2); doc.setFont('helvetica', 'normal');
  // Cotes horizontales au-dessus : marge, pièce, espace, entraxe
  const yh = by - 3.5;
  D.rv(c0.x, yh - 1, by); D.rv(c0.x + d.w, yh - 1, by);
  D.h(0, c0.x, yh, cm(d.mx));
  D.h(c0.x, c0.x + d.w, yh, cm(d.w));
  if (c1) {
    D.rv(c1.x, yh - 1, by); D.h(c0.x + d.w, c1.x, yh, cm(d.gx));
    const ye = by + ry1 * kd + 5;
    D.rv(c0.x + d.w / 2, by, ye + 1); D.rv(c1.x + d.w / 2, by, ye + 1);
    D.h(c0.x + d.w / 2, c1.x + d.w / 2, ye, `entraxe ${cm(d.w + d.gx)}`, 2.8);
  }
  // Cotes verticales à gauche : départ, pièce, espace
  if (pr) {
    const xv = bx - 3.5;
    D.rh(debut, xv - 1, D.X(c0.x)); D.rh(pr.y + d.L, xv - 1, D.X(c0.x));
    D.v(0, debut, xv, cm(debut));
    D.v(debut, pr.y + d.L, xv, cm(pr.y + d.L - debut));
    const suiv = col1.find(p => p.y > pr.y);
    if (suiv) { D.rh(suiv.y, xv - 1, D.X(c0.x)); D.v(pr.y + d.L, suiv.y, xv - 4.5, cm(d.gy)); }
  }
  doc.setFontSize(6.5); doc.setTextColor(...muted);
  doc.text(doc.splitTextToSize(txt(`Échelle ~1:${Math.max(1, Math.round(10 / kd))}. Cotes en cm, mesurées depuis le bord haut et le bord gauche du mur. Ligne pointillée : marge haute.`), dw), dx, by + ry1 * kd + 12);


  // Données de pose (colonne de droite)
  const rx = 212;
  doc.setFont('helvetica', 'bold'); doc.setFontSize(10); doc.setTextColor(...ink);
  doc.text('Données de pose', rx, 30);
  const donnees = [
    ['Mur (L × H)', `${cm(d.W)} × ${cm(d.H)}`],
    ['Forme des pièces', d.forme],
    ['Taille d\'une pièce', `${cm(d.w)} × ${cm(d.L)}`],
    ...(() => {
      // Morceaux coupés : taille de chaque longueur différente et nombre de morceaux
      const m = new Map();
      d.pieces.filter(p => p.cut).forEach(p => { const l = Math.round(p.vis * 10) / 10; m.set(l, (m.get(l) || 0) + 1); });
      return [...m].sort((x, y) => y[0] - x[0]).map(([l, q], i) => [i ? '' : 'Taille d\'une pièce coupée', `${cm(d.w)} × ${cm(l)} (${q} morceau${q > 1 ? 'x' : ''})`]);
    })(),
    ['Colonnes', String(d.cols)],
    ['Pièces par colonne', `${d.n}${d.offset ? ` (colonnes paires décalées de ${d.offset} %)` : ''}`],
    ['Espace entre colonnes', cm(d.gx)],
    ['Espace entre pièces', cm(d.gy)],
    ['Entraxe des colonnes', cm(d.w + d.gx)],
    ['Marge gauche / droite', cm(d.mx)],
    ['Marge haut / bas', cm(d.my)],
    ['Départ 1re pièce (haut)', pr ? cm(Math.max(pr.y, top)) : '—'],
    ['Pièces à fabriquer', d.fab.paires ? `${d.fab.n} (dont ${d.fab.paires} coupées en deux)` : String(d.fab.n)],
    ['Morceaux posés', String(d.pieces.length)],
    [d.avecMiroir ? d.miroir : 'Miroir', d.avecMiroir ? `${d.fab.m.n} à fabriquer (${d.nbMiroirs} posées${d.fab.m.paires ? `, ${d.fab.m.paires} coupées en deux` : ''})` : 'aucun'],
    [d.teinte, `${d.fab.t.n} à fabriquer (${d.nbTeintes} posées${d.fab.t.paires ? `, ${d.fab.t.paires} coupées en deux` : ''})`],
    ['Couleur du mur', d.mur],
    ['Motif', d.avecMiroir ? `${d.motif}${d.retouche ? ' (retouché)' : ''}` : '—'],
  ];
  autoTable(doc, {
    startY: 33, margin: { left: rx, right: M }, tableWidth: PW - M - rx,
    body: donnees.map(([a, b]) => [txt(a), txt(b)]),
    theme: 'plain',
    styles: { font: 'helvetica', fontSize: 8, textColor: ink, cellPadding: { top: 1.3, bottom: 1.3, left: 0, right: 1 } },
    columnStyles: { 0: { textColor: muted, cellWidth: 34 }, 1: { fontStyle: 'bold' } },
    didDrawCell: (h) => { if (h.column.index === 1) { doc.setDrawColor(...line); doc.setLineWidth(0.1); doc.line(rx, h.cell.y + h.cell.height, PW - M, h.cell.y + h.cell.height); } },
  });
  // Légende des couleurs
  // @ts-ignore
  let ly = (doc.lastAutoTable?.finalY ?? 120) + 6;
  doc.setFontSize(7.5);
  [[d.miroirHex, d.avecMiroir ? d.miroir : null], [d.teinteHex, d.teinte]].forEach(([hex, nom]) => {
    if (!nom) return;
    doc.setFillColor(hex); doc.setDrawColor(...line); doc.rect(rx, ly - 3, 4, 4, 'FD');
    doc.setTextColor(...ink); doc.text(txt(nom), rx + 6, ly); ly += 6;
  });

  /* ---------- Page 2 : implantation colonne par colonne ---------- */
  doc.addPage('a4', 'landscape');
  entete('Implantation colonne par colonne');
  doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(...muted);
  doc.text(txt("Distances mesurées depuis le bord gauche et le bord haut du mur. Séquence lue de haut en bas : M = miroir, T = teinte, (c) = pièce coupée avec sa longueur."), M, 27);
  const lignes = colX.map(({ c, x }) => {
    const ps = d.pieces.filter(p => p.c === c).sort((a, b) => a.y - b.y);
    const premier = ps[0] ? Math.max(ps[0].y, top) : 0;
    const seq = ps.map(p => `${p.mir ? 'M' : 'T'}${p.cut ? `(c ${f1(p.vis)})` : ''}`).join(' ');
    return [String(c + 1), f1(x), f1(x + d.w / 2), f1(premier), String(ps.length), seq];
  });
  autoTable(doc, {
    startY: 31, margin: { left: M, right: M, top: 26 },
    head: [['Col.', 'Bord gauche (cm)', 'Axe (cm)', '1re pièce depuis le haut (cm)', 'Pièces', 'Séquence de haut en bas']],
    body: lignes,
    styles: { font: 'helvetica', fontSize: 7.5, textColor: ink, cellPadding: 1.6, lineColor: line, lineWidth: 0.1 },
    headStyles: { fillColor: ink, textColor: [251, 249, 245], fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [251, 249, 245] },
    columnStyles: { 0: { halign: 'center', cellWidth: 12 }, 1: { halign: 'right', cellWidth: 26 }, 2: { halign: 'right', cellWidth: 20 }, 3: { halign: 'right', cellWidth: 38 }, 4: { halign: 'right', cellWidth: 16 } },
    didDrawPage: () => entete('Implantation colonne par colonne'),
  });

  /* ---------- Page 3 : liste de débit + consignes ---------- */
  doc.addPage('a4', 'landscape');
  entete('Liste de débit et consignes de pose');
  autoTable(doc, {
    startY: 27, margin: { left: M, right: 160 },
    head: [['Taille (l × L)', 'Finition', 'Quantité', 'Type']],
    body: d.debit.map(r => [`${f1(d.w)} × ${cm(r.len)}`, txt(r.mir ? d.miroir : d.teinte), String(r.q), r.cut ? 'coupée' : 'entière']),
    foot: [['Morceaux posés', '', String(d.pieces.length), ''], ['Pièces à fabriquer', '', String(d.fab.n), d.fab.paires ? `${d.fab.paires} coupées en deux` : '']],
    styles: { font: 'helvetica', fontSize: 8, textColor: ink, cellPadding: 1.8, lineColor: line, lineWidth: 0.1 },
    headStyles: { fillColor: ink, textColor: [251, 249, 245], fontStyle: 'bold' },
    footStyles: { fillColor: [247, 243, 236], textColor: ink, fontStyle: 'bold' },
    columnStyles: { 0: { halign: 'right' }, 2: { halign: 'right' } },
  });
  const cx = 150;
  doc.setFont('helvetica', 'bold'); doc.setFontSize(10); doc.setTextColor(...ink);
  doc.text('Consignes de pose', cx, 31);
  const consignes = [
    `Vérifier sur site les dimensions du mur (${cm(d.W)} × ${cm(d.H)}) avant toute découpe.`,
    `Tracer au niveau une ligne horizontale à ${pr ? cm(Math.max(pr.y, top)) : '—'} du haut : c'est le haut de la première pièce entière de la colonne 1.`,
    `Tracer l'axe vertical de la colonne 1 à ${cm(c0.x + d.w / 2)} du bord gauche, puis reporter un entraxe de ${cm(d.w + d.gx)} pour chaque colonne suivante (voir page 2).`,
    `Poser les pièces de haut en bas en gardant ${cm(d.gy)} entre deux pièces d'une même colonne (cales d'espacement).`,
    d.offset ? `Les colonnes paires sont décalées de ${d.offset} % d'une pièce : commencer par la pièce coupée indiquée dans la séquence.` : 'Toutes les colonnes commencent à la même hauteur.',
    `Respecter l'ordre miroir / teinte indiqué pour chaque colonne (page 2) afin d'obtenir le motif ${d.motif}.`,
    d.fab.paires ? `Morceaux coupés : ${d.coupesM + d.coupesT}, de ${[...new Set(d.pieces.filter(p => p.cut).map(p => cm(Math.round(p.vis * 10) / 10)))].join(' / ')} de long sur ${cm(d.w)} de large. Une pièce entière de ${cm(d.L)} donne deux morceaux. Une moitié miroir s'assemble seulement avec une moitié miroir, une moitié teinte avec une moitié teinte. ${d.avecMiroir ? `Miroir : ${d.fab.m.n} pièces dont ${d.fab.m.paires} coupées en deux. ` : ''}Teinte : ${d.fab.t.n} pièces dont ${d.fab.t.paires} coupées en deux. Total à fabriquer : ${d.fab.n}.` : `Pièces coupées : ${d.coupesM + d.coupesT}. Longueur minimale conservée : ${cm(d.minCut)}.`,
  ];
  doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5);
  let y = 38;
  consignes.forEach((c, i) => {
    const l = doc.splitTextToSize(txt(c), PW - M - cx - 6);
    doc.setTextColor(...bronze); doc.text(`${i + 1}.`, cx, y);
    doc.setTextColor(...ink); doc.text(l, cx + 6, y); y += l.length * 4 + 2.5;
  });

  // Pied de page
  const n = doc.getNumberOfPages();
  for (let i = 1; i <= n; i++) {
    doc.setPage(i); doc.setFontSize(7); doc.setTextColor(...muted);
    doc.text(txt(`Pieces of Art · fiche technique ${ref}`), M, 203);
    doc.text(`${i} / ${n}`, PW - M, 203, { align: 'right' });
  }
  if (d.apercu) return doc.output('datauristring');
  doc.save(`fiche-technique-${ref}.pdf`);
}
