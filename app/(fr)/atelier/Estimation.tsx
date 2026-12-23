'use client';
/* Estimation du devis d'une demande, modifiable ligne par ligne, puis devis PDF téléchargeable */
import { useEffect, useState } from 'react';
import s from './atelier.module.css';
import { type Estimation, type Ligne, type Tarifs, type Config, type Fournisseur, estimer, totaux, mad, FINITIONS, coutsUnitaires, coutRevient } from './devis-calcul';
import { telechargerDevis, devisPdfFichier } from './devis-pdf';

type Demande = { id: number; nom: string; ville: string; contact: string; motif: string | null; config: Config | null; apercu: string | null; estimation?: Estimation | null };

const num = (v: string) => { const n = parseFloat(v.replace(',', '.')); return Number.isFinite(n) ? n : 0; };

type WaStatut = { etat: 'envoye' | 'ignore' | 'erreur'; raison?: string; total_ttc?: number; at: string };

// Numéro WhatsApp du client (06… → +212…), ou null si le contact est un e-mail
function numeroClient(c: string) {
  if (c.includes('@')) return null;
  const d = c.replace(/\D/g, '');
  if (d.length < 8) return null;
  return d.startsWith('00') ? d.slice(2) : /^0[5-7]\d{8}$/.test(d) ? '212' + d.slice(1) : d;
}

export function EstimationPanel({ d, tarifs, onSaved, onWhatsapp, say }: { d: Demande; tarifs: Tarifs; onSaved: (e: Estimation) => void; onWhatsapp?: (w: WaStatut) => void; say: (t: string) => void }) {
  const [e, setE] = useState<Estimation>(() => d.estimation ?? estimer(d.id, d.config || {}, d.ville, tarifs));
  const [busy, setBusy] = useState<'' | 'save' | 'pdf' | 'wa'>('');
  const T = totaux(e);
  const tarifsVides = !tarifs.teinte && !tarifs.pose && !Object.values(tarifs.miroir).some(Boolean);

  const setLigne = (i: number, patch: Partial<Ligne>) => setE({ ...e, lignes: e.lignes.map((l, k) => (k === i ? { ...l, ...patch } : l)) });

  async function save() {
    setBusy('save');
    try {
      const r = await fetch(`/api/devis/${d.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ estimation: e }) });
      if (!r.ok) throw new Error();
      onSaved(e); say('Estimation enregistrée.');
    } catch { say('Enregistrement impossible. Réessayez.'); }
    finally { setBusy(''); }
  }

  // Envoi du devis PDF (en pièce jointe) au client sur WhatsApp :
  // - API Meta configurée : le PDF part directement, sans quitter l'atelier ;
  // - sinon, sur téléphone (et navigateurs compatibles) : feuille de partage avec le PDF → choisir WhatsApp ;
  // - sinon : le PDF est téléchargé et la discussion WhatsApp Web s'ouvre avec le message prêt (glisser le PDF dedans).
  const [api, setApi] = useState(false);
  const [envoi, setEnvoi] = useState<{ wa: string; texte: string } | null>(null);
  useEffect(() => { fetch(`/api/devis/${d.id}/whatsapp`).then(r => r.json()).then(j => setApi(!!j.api)).catch(() => {}); }, [d.id]);

  async function whatsapp() {
    const num = numeroClient(d.contact);
    if (!num) { say('Le client a laissé un e-mail, pas de numéro WhatsApp.'); return; }
    if (!(T.ttc > 0)) { say('Le devis est à 0 : complétez les lignes avant de l’envoyer.'); return; }
    const texte = `Bonjour ${d.nom}, merci pour votre demande. Voici votre devis BeART n° ${e.numero}, d’un montant de ${mad(T.ttc)} TTC (PDF ci-joint). L’atelier reste à votre disposition pour toute question ou pour valider la commande.`;
    setBusy('wa'); setEnvoi(null);
    try {
      if (api) {
        const r = await fetch(`/api/devis/${d.id}/whatsapp`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ estimation: e }) });
        const j = await r.json().catch(() => ({}));
        if (j.statut) onWhatsapp?.(j.statut);
        if (j.ok) { onSaved(e); say(`Devis PDF envoyé sur WhatsApp au +${j.numero}.`); }
        else say(`Envoi impossible : ${j.raison || 'réessayez'}.`);
        return;
      }
      const essai = new File([''], 'devis.pdf', { type: 'application/pdf' });
      const partage = typeof navigator.canShare === 'function' && navigator.canShare({ files: [essai] }) && matchMedia('(pointer: coarse)').matches;
      const mobile = matchMedia('(pointer: coarse)').matches;
      const wa = mobile ? `https://wa.me/${num}?text=${encodeURIComponent(texte)}` : `https://web.whatsapp.com/send?phone=${num}&text=${encodeURIComponent(texte)}`;
      // La discussion est ouverte dès le clic (sinon le navigateur la bloque)
      const fen = partage ? null : window.open(wa, 'whatsapp');
      navigator.clipboard?.writeText(texte).catch(() => {});
      const fichier = await devisPdfFichier(e, tarifs, d);
      fetch(`/api/devis/${d.id}/whatsapp`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ estimation: e }) }).then(() => onSaved(e)).catch(() => {});
      if (partage) {
        try { await navigator.share({ files: [fichier], text: texte }); say('Choisissez WhatsApp puis le client : le PDF est joint.'); return; }
        catch (err) { if ((err as Error)?.name === 'AbortError') return; }
      }
      // Téléchargement du PDF à glisser dans la discussion
      const a = document.createElement('a'); a.href = URL.createObjectURL(fichier); a.download = fichier.name; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      if (!fen) window.open(wa, 'whatsapp');
      setEnvoi({ wa, texte });
      say('PDF téléchargé : glissez-le dans la discussion WhatsApp, puis Entrée.');
    } catch { say('Envoi impossible. Réessayez.'); }
    finally { setBusy(''); }
  }

  async function pdf() {
    setBusy('pdf');
    try { await telechargerDevis(e, tarifs, d); say('Devis téléchargé.'); }
    catch { say('Le PDF n’a pas pu être créé. Réessayez.'); }
    finally { setBusy(''); }
  }

  return (
    <div className={s.estim}>
      <div className={s.estimHead}>
        <p className="title-3">Estimation · <span className={s.mono}>{e.numero}</span></p>
        <button className={s.btn} onClick={() => setE(estimer(d.id, d.config || {}, d.ville, tarifs))}><i className="ph ph-arrow-counter-clockwise"></i>Recalculer depuis les tarifs</button>
      </div>
      {tarifsVides && <p className={`${s.c5} ${s.warn}`}><i className="ph ph-warning"></i> Les tarifs ne sont pas encore renseignés : ouvrez « Tarifs » en haut de la page.</p>}
      {e.incomplet && <p className={`${s.c5} ${s.warn}`}><i className="ph ph-info"></i> Demande ancienne : la répartition miroir et teinte n’est pas connue. Les pièces sont comptées en teinte, ajustez les quantités.</p>}

      <div className={s.tableWrap}>
        <table className={s.table}>
          <thead><tr><th>Désignation</th><th>Qté</th><th>Unité</th><th>Prix unit. HT</th><th>Total HT</th><th aria-label="Supprimer"></th></tr></thead>
          <tbody>
            {e.lignes.map((l, i) => (
              <tr key={i}>
                <td><input className={s.cell} value={l.designation} onChange={ev => setLigne(i, { designation: ev.target.value })} aria-label="Désignation" /></td>
                <td><input className={`${s.cell} ${s.num}`} inputMode="decimal" value={String(l.qte)} onChange={ev => setLigne(i, { qte: num(ev.target.value) })} aria-label="Quantité" /></td>
                <td><input className={s.cell} value={l.unite} onChange={ev => setLigne(i, { unite: ev.target.value })} aria-label="Unité" /></td>
                <td><input className={`${s.cell} ${s.num}`} inputMode="decimal" value={String(l.pu)} onChange={ev => setLigne(i, { pu: num(ev.target.value) })} aria-label="Prix unitaire HT" /></td>
                <td className={s.num}>{mad(l.qte * l.pu)}</td>
                <td><button className={s.iconBtn} aria-label="Supprimer la ligne" onClick={() => setE({ ...e, lignes: e.lignes.filter((_, k) => k !== i) })}><i className="ph ph-x"></i></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <button className={s.btn} style={{ marginTop: 'var(--s100)' }} onClick={() => setE({ ...e, lignes: [...e.lignes, { designation: '', qte: 1, unite: 'forfait', pu: 0 }] })}><i className="ph ph-plus"></i>Ajouter une ligne</button>

      <div className={s.estimFoot}>
        <div className={s.estimOpts}>
          <label className={s.c4}>Remise %<input className={s.input} inputMode="decimal" value={String(e.remisePct)} onChange={ev => setE({ ...e, remisePct: num(ev.target.value) })} /></label>
          <label className={s.c4}>TVA %<input className={s.input} inputMode="decimal" value={String(e.tvaPct)} onChange={ev => setE({ ...e, tvaPct: num(ev.target.value) })} /></label>
          <label className={s.c4}>Acompte %<input className={s.input} inputMode="decimal" value={String(e.acomptePct)} onChange={ev => setE({ ...e, acomptePct: num(ev.target.value) })} /></label>
          <label className={s.c4}>Date<input className={s.input} type="date" value={e.date} onChange={ev => setE({ ...e, date: ev.target.value })} /></label>
          <label className={`${s.c4} ${s.wide}`}>Note sur le devis (facultatif)<textarea className={s.input} rows={2} value={e.notes} onChange={ev => setE({ ...e, notes: ev.target.value })} /></label>
        </div>
        <dl className={s.totals}>
          <dt>Total HT</dt><dd>{mad(T.ht)}</dd>
          {T.remise > 0 && <><dt>Remise {e.remisePct} %</dt><dd>− {mad(T.remise)}</dd></>}
          <dt>TVA {e.tvaPct} %</dt><dd>{mad(T.tva)}</dd>
          <dt className={s.ttc}>Total TTC</dt><dd className={s.ttc}>{mad(T.ttc)}</dd>
          {e.acomptePct > 0 && <><dt>Acompte {e.acomptePct} %</dt><dd>{mad(T.acompte)}</dd></>}
        </dl>
      </div>
      {(() => {
        // Coût de revient et marge : visibles seulement dans l'atelier, jamais sur le devis PDF
        const c = coutRevient(d.config || {}, tarifs);
        if (!c.total) return null;
        const marge = T.htNet - c.total, pct = T.htNet ? Math.round((marge / T.htNet) * 100) : 0;
        return (
          <div className={s.marge} aria-label="Coût de revient et marge">
            <div><span className={`${s.c5} ${s.muted}`}>Coût fournisseur</span><b>{mad(c.total)}</b>
              <span className={`${s.c5} ${s.muted}`}>{c.nt} teinte × {mad(c.u.teinte)}{c.nm ? ` + ${c.nm} miroir × ${mad(c.u.miroir)}` : ''}</span></div>
            <div><span className={`${s.c5} ${s.muted}`}>Marge brute (HT)</span><b className={marge < 0 ? s.neg : undefined}>{mad(marge)}</b>
              <span className={`${s.c5} ${s.muted}`}>{pct} % du total HT{T.remise > 0 ? ', après remise' : ''} · frais de pose et livraison non déduits</span></div>
          </div>
        );
      })()}

      <div className={`${s.row} ${s.actions}`}>
        <button className={`${s.btn} ${s.waBtn}`} onClick={whatsapp} disabled={!!busy}><i className="ph ph-whatsapp-logo"></i>{busy === 'wa' ? 'Préparation du PDF…' : 'Envoyer le devis PDF sur WhatsApp'}</button>
        <button className={`${s.btn} ${s.dark}`} onClick={pdf} disabled={!!busy}><i className="ph ph-file-pdf"></i>{busy === 'pdf' ? 'Création du PDF…' : 'Télécharger le devis PDF'}</button>
        <button className={s.btn} onClick={save} disabled={!!busy}><i className="ph ph-floppy-disk"></i>{busy === 'save' ? 'Enregistrement…' : 'Enregistrer l’estimation'}</button>
      </div>
      {envoi && (
        <div className={s.waEnvoi} role="status">
          <p className={s.c5}><i className="ph ph-file-pdf"></i> Le PDF du devis est dans vos téléchargements : glissez-le dans la discussion WhatsApp du client, puis appuyez sur Entrée.</p>
          <div className={s.row}>
            <a className={`${s.btn} ${s.waBtn}`} href={envoi.wa} target="whatsapp" rel="noopener"><i className="ph ph-whatsapp-logo"></i>Ouvrir la discussion WhatsApp</a>
            <button className={s.btn} onClick={async () => { try { await navigator.clipboard.writeText(envoi.texte); say('Message copié.'); } catch { say('Copie impossible.'); } }}><i className="ph ph-copy"></i>Copier le message</button>
          </div>
        </div>
      )}
    </div>
  );
}

/* Grille de tarifs et informations société, partagées par tous les devis */
export function TarifsPanel({ tarifs, onSave, onClose }: { tarifs: Tarifs; onSave: (t: Tarifs) => Promise<boolean>; onClose: () => void }) {
  const [t, setT] = useState<Tarifs>(tarifs);
  const [busy, setBusy] = useState(false);
  const n = (v: string) => num(v);
  const F = ({ key, label, value, onChange, unit, type = 'num' }: { key?: string; label: string; value: string | number; onChange: (v: string) => void; unit?: string; type?: 'num' | 'text' }) => (
    <label key={key ?? label} className={s.c4}>{label}
      <span className={s.unitWrap}><input className={s.input} inputMode={type === 'num' ? 'decimal' : undefined} value={String(value)} onChange={ev => onChange(ev.target.value)} />{unit && <span className={s.unit}>{unit}</span>}</span>
    </label>
  );
  async function save() { setBusy(true); const ok = await onSave(t); setBusy(false); if (ok) onClose(); }

  return (
    <section className={`${s.card} ${s.tarifs}`} aria-labelledby="tarifs-title">
      <div className={s.estimHead}><h2 className={s.h3} id="tarifs-title">Tarifs et informations du devis</h2><button className={s.iconBtn} onClick={onClose} aria-label="Fermer"><i className="ph ph-x"></i></button></div>
      <p className={`${s.b6} ${s.muted}`}>Montants hors taxes, en dirhams. Ils servent à pré remplir chaque estimation, que vous pouvez ensuite ajuster.</p>

      <h3 className="title-4">Pièces</h3>
      <div className={s.grid}>
        {F({ label: 'Pièce teinte', value: t.teinte, unit: 'MAD / pièce', onChange: v => setT({ ...t, teinte: n(v) }) })}
        {(Object.keys(FINITIONS) as (keyof Tarifs['miroir'])[]).map(k => F({ key: k, label: `Pièce ${FINITIONS[k]}`, value: t.miroir[k], unit: 'MAD / pièce', onChange: v => setT({ ...t, miroir: { ...t.miroir, [k]: n(v) } }) }))}
        {F({ label: 'Découpe (pièce coupée)', value: t.decoupe, unit: 'MAD / pièce', onChange: v => setT({ ...t, decoupe: n(v) }) })}
        {F({ label: 'Réserve casse', value: t.cassePct, unit: '%', onChange: v => setT({ ...t, cassePct: n(v) }) })}
      </div>

      <h3 className="title-4">Prix fournisseur (coût de revient, jamais affiché sur le devis)</h3>
      {(() => {
        const f = t.fournisseur, u = coutsUnitaires(f);
        const setF = (k: keyof Fournisseur) => (v: string) => setT({ ...t, fournisseur: { ...f, [k]: n(v) } });
        return (<>
          <div className={s.grid}>
            {F({ label: 'Panneau HDF brut (366 × 200 cm)', value: f.panneauPrix, unit: 'MAD', onChange: setF('panneauPrix') })}
            {F({ label: 'Transport du panneau', value: f.panneauTransport, unit: 'MAD', onChange: setF('panneauTransport') })}
            {F({ label: 'Pièces tirées d\'un panneau', value: f.panneauPieces, unit: 'pièces', onChange: setF('panneauPieces') })}
            {F({ label: 'Découpe CNC (prix du lot)', value: f.cncLot, unit: 'MAD', onChange: setF('cncLot') })}
            {F({ label: 'Pièces par lot CNC', value: f.cncPieces, unit: 'pièces', onChange: setF('cncPieces') })}
            {F({ label: 'Traitement HDF teinte (prix du lot)', value: f.traitementLot, unit: 'MAD', onChange: setF('traitementLot') })}
            {F({ label: 'Pièces par lot de traitement', value: f.traitementPieces, unit: 'pièces', onChange: setF('traitementPieces') })}
            {F({ label: 'Miroir (prix du lot)', value: f.miroirLot, unit: 'MAD', onChange: setF('miroirLot') })}
            {F({ label: 'Pièces miroir par lot', value: f.miroirPieces, unit: 'pièces', onChange: setF('miroirPieces') })}
          </div>
          <div className={s.marge}>
            <div><span className={`${s.c5} ${s.muted}`}>Coût d&apos;une pièce teinte</span><b>{mad(u.teinte)}</b>
              <span className={`${s.c5} ${s.muted}`}>HDF {mad(u.panneau)} + CNC {mad(u.cnc)} + traitement {mad(u.traitement)}</span>
              {t.teinte > 0 && <span className={`${s.c5} ${s.muted}`}>Vendue {mad(t.teinte)} · marge {mad(t.teinte - u.teinte)}</span>}</div>
            <div><span className={`${s.c5} ${s.muted}`}>Coût d&apos;une pièce miroir</span><b>{mad(u.miroir)}</b>
              <span className={`${s.c5} ${s.muted}`}>{mad(f.miroirLot)} ÷ {f.miroirPieces} pièces</span>
              {t.miroir.bronze > 0 && <span className={`${s.c5} ${s.muted}`}>Vendue {mad(t.miroir.bronze)} (bronze) · marge {mad(t.miroir.bronze - u.miroir)}</span>}</div>
          </div>
        </>);
      })()}

      <h3 className="title-4">Pose et livraison</h3>
      <div className={s.grid}>
        {F({ label: 'Pose', value: t.pose, unit: 'MAD / m²', onChange: v => setT({ ...t, pose: n(v) }) })}
        {F({ label: 'Livraison par défaut', value: t.livraisonDefaut, unit: 'MAD', onChange: v => setT({ ...t, livraisonDefaut: n(v) }) })}
        <label className={`${s.c4} ${s.wide}`}>Livraison par ville (une par ligne, ex. « Casablanca = 300 »)
          <textarea className={s.input} rows={3} value={t.livraisonVilles} onChange={ev => setT({ ...t, livraisonVilles: ev.target.value })} /></label>
      </div>

      <h3 className="title-4">Règles commerciales</h3>
      <div className={s.grid}>
        {F({ label: 'Remise à partir de', value: t.remiseSeuilM2, unit: 'm²', onChange: v => setT({ ...t, remiseSeuilM2: n(v) }) })}
        {F({ label: 'Remise', value: t.remisePct, unit: '%', onChange: v => setT({ ...t, remisePct: n(v) }) })}
        {F({ label: 'Minimum de commande', value: t.minimum, unit: 'MAD HT', onChange: v => setT({ ...t, minimum: n(v) }) })}
        {F({ label: 'TVA', value: t.tvaPct, unit: '%', onChange: v => setT({ ...t, tvaPct: n(v) }) })}
        {F({ label: 'Acompte', value: t.acomptePct, unit: '%', onChange: v => setT({ ...t, acomptePct: n(v) }) })}
        {F({ label: 'Validité du devis', value: t.validiteJours, unit: 'jours', onChange: v => setT({ ...t, validiteJours: n(v) }) })}
        {F({ label: 'Délai de fabrication et pose', value: t.delai, type: 'text', onChange: v => setT({ ...t, delai: v }) })}
        <label className={`${s.c4} ${s.wide}`}>Conditions (bas du devis)
          <textarea className={s.input} rows={3} value={t.conditions} onChange={ev => setT({ ...t, conditions: ev.target.value })} /></label>
      </div>

      <h3 className="title-4">Société (en-tête et pied du devis)</h3>
      <div className={s.grid}>
        {F({ label: 'Raison sociale', value: t.societe.nom, type: 'text', onChange: v => setT({ ...t, societe: { ...t.societe, nom: v } }) })}
        {F({ label: 'Adresse', value: t.societe.adresse, type: 'text', onChange: v => setT({ ...t, societe: { ...t.societe, adresse: v } }) })}
        {F({ label: 'Ville', value: t.societe.ville, type: 'text', onChange: v => setT({ ...t, societe: { ...t.societe, ville: v } }) })}
        {F({ label: 'Téléphone', value: t.societe.tel, type: 'text', onChange: v => setT({ ...t, societe: { ...t.societe, tel: v } }) })}
        {F({ label: 'E-mail', value: t.societe.email, type: 'text', onChange: v => setT({ ...t, societe: { ...t.societe, email: v } }) })}
        {F({ label: 'ICE', value: t.societe.ice, type: 'text', onChange: v => setT({ ...t, societe: { ...t.societe, ice: v } }) })}
        {F({ label: 'RC', value: t.societe.rc, type: 'text', onChange: v => setT({ ...t, societe: { ...t.societe, rc: v } }) })}
        {F({ label: 'IF', value: t.societe.if, type: 'text', onChange: v => setT({ ...t, societe: { ...t.societe, if: v } }) })}
      </div>

      <div className={`${s.row} ${s.actions}`}>
        <button className={`${s.btn} ${s.dark}`} onClick={save} disabled={busy}><i className="ph ph-floppy-disk"></i>{busy ? 'Enregistrement…' : 'Enregistrer les tarifs'}</button>
        <button className={s.btn} onClick={onClose}>Annuler</button>
      </div>
    </section>
  );
}
