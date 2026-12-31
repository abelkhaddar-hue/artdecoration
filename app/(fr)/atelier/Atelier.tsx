'use client';
/* Espace atelier : connexion et liste des demandes de devis.
   Toutes les données passent par l'API Node.js du site (/api/...), jamais directement par Supabase. */
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import s from './atelier.module.css';
import { EstimationPanel, TarifsPanel } from './Estimation';
import Statistiques from './Statistiques';
import Mobilier from './Mobilier';
import { type Tarifs, type Estimation, type Config, avecDefauts } from './devis-calcul';

type Statut = 'nouveau' | 'en cours' | 'traité';
type Devis = {
  id: number; created_at: string; nom: string; ville: string; contact: string; note: string | null;
  message: string; motif: string | null; config: Config | null;
  apercu: string | null; statut: Statut; estimation?: Estimation | null;
};
const LBL: Record<Statut, [string, string]> = { nouveau: ['Nouvelle', s.nouveau], 'en cours': ['En cours', s.encours], traité: ['Traitée', s.traite] };
const FILTERS: [string, string][] = [['all', 'Toutes'], ['nouveau', 'Nouvelles'], ['en cours', 'En cours'], ['traité', 'Traitées']];

// Les numéros en 06… sont considérés marocains (+212)
function waLink(c: string) {
  const d = c.replace(/\D/g, '');
  if (d.length < 8 || c.includes('@')) return null;
  return 'https://wa.me/' + (d.startsWith('00') ? d.slice(2) : d.startsWith('0') ? '212' + d.slice(1) : d);
}

export default function Atelier() {
  const [view, setView] = useState<'loading' | 'login' | 'mfa' | 'list' | 'error'>('loading');
  const [mfaStep, setMfaStep] = useState<'enroll' | 'verify'>('verify');
  const [rows, setRows] = useState<Devis[]>([]);
  const [filter, setFilter] = useState('all');
  const [toast, setToast] = useState('');
  const [confirmId, setConfirmId] = useState<number | null>(null);
  const [tarifs, setTarifs] = useState<Tarifs>(avecDefauts(null));
  const [tarifsOk, setTarifsOk] = useState(true);
  const [showTarifs, setShowTarifs] = useState(false);
  const [estimId, setEstimId] = useState<number | null>(null);
  const [rubrique, setRubrique] = useState<'demandes' | 'stats' | 'mobilier'>('demandes');
  // Ouverture directe des statistiques depuis le simulateur (/atelier?r=stats)
  useEffect(() => { const r = new URLSearchParams(location.search).get('r'); if (r === 'stats' || r === 'mobilier') setRubrique(r); }, []);
  // Retour du simulateur après un ajustement (/atelier?d=12) : le devis de la demande s'ouvre directement
  const cible = useRef<number | null>(null);
  useEffect(() => { const d = Number(new URLSearchParams(location.search).get('d')); if (d > 0) { cible.current = d; setEstimId(d); history.replaceState(null, '', '/atelier'); } }, []);
  useEffect(() => { if (view !== 'list' || !cible.current) return; document.getElementById(`demande-${cible.current}`)?.scrollIntoView({ block: 'start' }); cible.current = null; }, [view]);

  const say = (t: string) => { setToast(t); setTimeout(() => setToast(''), 2400); };

  const load = useCallback(async () => {
    setView('loading');
    try {
      const r = await fetch('/api/devis', { cache: 'no-store' });
      if (r.status === 401) {
        const { step } = await r.json().catch(() => ({ step: 'none' }));
        if (step === 'enroll' || step === 'verify') { setMfaStep(step); return setView('mfa'); }
        return setView('login');
      }
      if (!r.ok) throw new Error();
      setRows(await r.json());
      setView('list');
      // Grille de tarifs de l'atelier (table « parametres », voir supabase-devis.sql)
      const p = await fetch('/api/parametres', { cache: 'no-store' }).catch(() => null);
      if (p && p.ok) { const j = await p.json(); setTarifs(avecDefauts(j.data)); setTarifsOk(true); } else setTarifsOk(false);
    } catch { setView('error'); }
  }, []);
  useEffect(() => { load(); }, [load]);

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    setRows([]); setView('login');
  }

  async function setStatut(id: number, statut: Statut) {
    const old = rows;
    setRows(rows.map(r => (r.id === id ? { ...r, statut } : r)));
    const r = await fetch(`/api/devis/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ statut }) });
    if (r.status === 401) return load();
    if (!r.ok) { setRows(old); say('Mise à jour impossible. Réessayez.'); } else say('Statut mis à jour.');
  }

  async function remove(id: number) {
    setConfirmId(null);
    const r = await fetch(`/api/devis/${id}`, { method: 'DELETE' });
    if (r.status === 401) return load();
    if (!r.ok) return say('Suppression impossible. Réessayez.');
    setRows(rows.filter(x => x.id !== id)); say('Demande supprimée.');
  }

  async function saveTarifs(t: Tarifs) {
    const r = await fetch('/api/parametres', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ data: t }) });
    if (r.status === 401) { load(); return false; }
    if (!r.ok) { say('Enregistrement impossible. Le script supabase-devis.sql a-t-il été lancé ?'); return false; }
    setTarifs(t); setTarifsOk(true); say('Tarifs enregistrés.'); return true;
  }

  async function copy(t: string) {
    try { await navigator.clipboard.writeText(t); say('Message copié.'); } catch { say('Copie impossible.'); }
  }

  const list = rows.filter(r => filter === 'all' || r.statut === filter);
  const n = rows.filter(r => r.statut === 'nouveau').length;

  return (
    <div className={s.page}>
      <div className={s.wrap}>
        <Link className={s.back} href="/"><i className="ph ph-arrow-left" aria-hidden="true"></i>Retour au site</Link>

        {view === 'login' && <LoginForm onDone={load} />}
        {view === 'mfa' && <MfaForm step={mfaStep} onDone={load} onCancel={logout} />}

        {view === 'error' && (
          <div className={`${s.card} ${s.empty}`} style={{ marginTop: 'var(--s600)' }}>
            <p className="title-3">Impossible de charger les demandes.</p>
            <p className={`${s.b6} ${s.muted}`}>Vérifiez la connexion internet, puis réessayez.</p>
            <button className={s.btn} style={{ marginTop: 'var(--s200)' }} onClick={load}><i className="ph ph-arrow-clockwise"></i>Réessayer</button>
          </div>
        )}

        {(view === 'list' || view === 'loading') && (
          <main>
            <div className={s.top}>
              <div>
                <h1 className={s.h}>Demandes de devis</h1>
                <p className={`${s.b6} ${s.muted}`} style={{ marginTop: 'var(--s50)' }}>
                  {view === 'loading' ? 'Chargement…' : `${rows.length} demande${rows.length > 1 ? 's' : ''} · ${n} nouvelle${n > 1 ? 's' : ''}`}
                </p>
              </div>
              <div className={s.row}>
                <button className={s.btn} onClick={() => setShowTarifs(v => !v)} aria-expanded={showTarifs}><i className="ph ph-currency-circle-dollar"></i>Tarifs</button>
                <button className={s.btn} onClick={load}><i className="ph ph-arrow-clockwise"></i>Actualiser</button>
                <button className={s.btn} onClick={logout}><i className="ph ph-sign-out"></i>Se déconnecter</button>
              </div>
            </div>
            {!tarifsOk && view === 'list' && (
              <p className={`${s.c5} ${s.warn}`} style={{ marginBottom: 'var(--s200)' }}><i className="ph ph-warning"></i> Les tarifs ne peuvent pas encore être enregistrés : lancez le script supabase-devis.sql dans Supabase.</p>
            )}
            {showTarifs && <TarifsPanel tarifs={tarifs} onSave={saveTarifs} onClose={() => setShowTarifs(false)} />}
            <div className={`${s.tabs} ${s.rubriques}`} role="tablist" aria-label="Rubriques">
              <button className={s.tab} role="tab" aria-selected={rubrique === 'demandes'} aria-pressed={rubrique === 'demandes'} onClick={() => setRubrique('demandes')}><i className="ph ph-tray"></i> Demandes</button>
              <button className={s.tab} role="tab" aria-selected={rubrique === 'stats'} aria-pressed={rubrique === 'stats'} onClick={() => setRubrique('stats')}><i className="ph ph-chart-bar"></i> Statistiques</button>
              <button className={s.tab} role="tab" aria-selected={rubrique === 'mobilier'} aria-pressed={rubrique === 'mobilier'} onClick={() => setRubrique('mobilier')}><i className="ph ph-couch"></i> Mobilier</button>
              <Link className={s.tab} href="/atelier/simulateur" style={{ textDecoration: 'none' }}><i className="ph ph-sliders-horizontal"></i> Simulateur</Link>
            </div>
            {rubrique === 'stats' && view === 'list' && <Statistiques rows={rows} />}
            {rubrique === 'mobilier' && view === 'list' && <Mobilier prix={tarifs.mobilier ?? {}} onSave={p => saveTarifs({ ...tarifs, mobilier: p })} />}
            {rubrique === 'demandes' && <>
            <div className={s.tabs} role="group" aria-label="Filtrer par statut">
              {FILTERS.map(([k, l]) => (
                <button key={k} className={s.tab} aria-pressed={filter === k} onClick={() => setFilter(k)}>{l}</button>
              ))}
            </div>
            <div className={s.list} aria-live="polite">
              {view === 'loading' && <><div className={s.skel} /><div className={s.skel} /></>}
              {view === 'list' && !list.length && (
                <div className={`${s.card} ${s.empty}`}>
                  <i className="ph ph-tray" style={{ fontSize: 32, color: 'var(--faint)' }}></i>
                  <p className="title-3" style={{ marginTop: 'var(--s100)' }}>{rows.length ? 'Aucune demande dans ce filtre.' : 'Aucune demande pour le moment.'}</p>
                  <p className={`${s.b6} ${s.muted}`}>Chaque devis préparé depuis le configurateur apparaîtra ici, même si le client n&apos;envoie pas le message WhatsApp.</p>
                </div>
              )}
              {view === 'list' && list.map(r => {
                const [l, c] = LBL[r.statut] || LBL.nouveau;
                const d = new Date(r.created_at), wa = waLink(r.contact), cf = r.config || {}, mail = r.contact.includes('@');
                return (
                  <article key={r.id} id={`demande-${r.id}`} className={`${s.card} ${s.item}`}>
                    <div className={s.thumb}>
                      {r.apercu
                        // Image SVG affichée en <img> : aucun script qu'elle contiendrait ne peut s'exécuter
                        ? <img alt={`Aperçu du mur de ${r.nom}`} src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(r.apercu)}`} />
                        : <i className="ph ph-image" style={{ fontSize: 24, color: 'var(--faint)' }}></i>}
                    </div>
                    <div>
                      <div className={s.head}>
                        <div>
                          <p className="title-3">{r.nom} <span className={s.muted}>· {r.ville}</span></p>
                          <div className={`${s.meta} ${s.c5} ${s.muted}`}>
                            <span><i className="ph ph-calendar-blank"></i>{d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })} à {d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</span>
                            <span><i className="ph ph-ruler"></i>{cf.W} × {cf.H} cm</span>
                            {r.motif && <span className={s.mono}>{r.motif}</span>}
                            <span><i className="ph ph-squares-four"></i>{cf.pieces} pièces</span>
                            {cf.modifie && <span><i className="ph ph-pencil-simple"></i>ajustée le {new Date(cf.modifie).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}</span>}
                          </div>
                        </div>
                        <span className={`${s.badge} ${c}`}>{l}</span>
                      </div>
                      {/* Contact, précisions et message complet sur une seule ligne pour gagner en hauteur */}
                      <div className={s.infoLine}>
                        <span className={s.b6}><i className={`ph ph-${mail ? 'envelope-simple' : 'phone'}`}></i> <span className={s.mono}>{r.contact}</span></span>
                        {r.note && <span className={`${s.b6} ${s.muted} ${s.note}`} title={r.note}>« {r.note} »</span>}
                        <details className={s.details}><summary>Message complet</summary><pre className={s.pre}>{r.message}</pre></details>
                      </div>
                      <div className={`${s.row} ${s.actions}`}>
                        <select className={s.select} aria-label="Statut" value={r.statut} onChange={e => setStatut(r.id, e.target.value as Statut)}>
                          {(Object.keys(LBL) as Statut[]).map(k => <option key={k} value={k}>{LBL[k][0]}</option>)}
                        </select>
                        {wa && <a className={`${s.btn} ${s.wa}`} href={wa} target="_blank" rel="noopener"><i className="ph ph-whatsapp-logo"></i>Répondre sur WhatsApp</a>}
                        {mail && <a className={s.btn} href={`mailto:${r.contact}?subject=${encodeURIComponent('Votre devis Be Interior')}`}><i className="ph ph-envelope-simple"></i>Répondre par e-mail</a>}
                        <button className={`${s.btn} ${s.dark}`} onClick={() => setEstimId(estimId === r.id ? null : r.id)} aria-expanded={estimId === r.id}><i className="ph ph-calculator"></i>{r.estimation ? 'Voir le devis' : 'Estimer le devis'}</button>
                        <Link className={s.btn} href={`/atelier/simulateur?demande=${r.id}`} prefetch={false}><i className="ph ph-sliders-horizontal"></i>Modifier la composition</Link>
                        <button className={s.btn} onClick={() => copy(r.message)}><i className="ph ph-copy"></i>Copier</button>
                        <button className={s.btn} onClick={() => setConfirmId(r.id)}><i className="ph ph-trash"></i>Supprimer</button>
                      </div>
                      {estimId === r.id && (
                        <EstimationPanel key={r.id} d={r} tarifs={tarifs} say={say}
                          onSaved={e => setRows(rs => rs.map(x => (x.id === r.id ? { ...x, estimation: e } : x)))} />
                      )}
                      {confirmId === r.id && (
                        <div className={s.confirm} role="alert">
                          <span className={s.b6}>Supprimer définitivement la demande de {r.nom} ? Elle ne pourra pas être récupérée.</span>
                          <button className={`${s.btn} ${s.dark}`} onClick={() => remove(r.id)}>Supprimer</button>
                          <button className={s.btn} onClick={() => setConfirmId(null)}>Annuler</button>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
            </>}
          </main>
        )}
      </div>
      <div className={`${s.toast} ${s.c4} ${toast ? s.show : ''}`} role="status">{toast}</div>
    </div>
  );
}

function LoginForm({ onDone }: { onDone: () => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setErr('Indiquez une adresse e-mail valide.');
    if (!password) return setErr('Indiquez votre mot de passe.');
    setBusy(true);
    try {
      const r = await fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });
      if (r.ok) { setPassword(''); onDone(); }
      else if (r.status === 429) setErr('Trop d’essais ratés. Réessayez dans 15 minutes.');
      else setErr(r.status === 503 ? 'Le serveur n’est pas encore relié à Supabase.' : 'Connexion refusée. Vérifiez l’e-mail et le mot de passe.');
    } catch { setErr('Connexion impossible. Vérifiez internet puis réessayez.'); }
    finally { setBusy(false); }
  }

  return (
    <section className={`${s.card} ${s.login}`}>
      <h1 className={s.h}>Demandes de devis</h1>
      <p className={`${s.b6} ${s.muted}`} style={{ marginTop: 'var(--s75)' }}>Réservé à l&apos;atelier. Connectez vous pour voir les demandes.</p>
      <form onSubmit={submit} noValidate>
        <div className={s.field}><label className={s.c4} htmlFor="l-email">E-mail</label><input className={s.input} id="l-email" type="email" autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} required /></div>
        <div className={s.field}><label className={s.c4} htmlFor="l-pass">Mot de passe</label><input className={s.input} id="l-pass" type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} required /></div>
        {err && <p className={`${s.c5} ${s.err}`} role="alert">{err}</p>}
        <button className={`${s.btn} ${s.dark}`} style={{ marginTop: 'var(--s300)' }} disabled={busy}><i className="ph ph-sign-in"></i>{busy ? 'Connexion…' : 'Se connecter'}</button>
      </form>
    </section>
  );
}

/* Étape 2 de la connexion : double vérification avec une appli (Google Authenticator, Authy, 1Password…) */
function MfaForm({ step, onDone, onCancel }: { step: 'enroll' | 'verify'; onDone: () => void; onCancel: () => void }) {
  const [qr, setQr] = useState<{ factorId: string; qr: string; secret: string } | null>(null);
  const [code, setCode] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const asked = useRef(false);
  useEffect(() => {
    if (step !== 'enroll' || asked.current) return;
    asked.current = true; // une seule demande de QR code, même si React relance l'effet
    fetch('/api/auth/mfa', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'enroll' }) })
      .then(r => (r.ok ? r.json() : Promise.reject()))
      .then(setQr)
      .catch(() => setErr('Impossible de préparer la double vérification. Rechargez la page.'));
  }, [step]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr('');
    if (!/^\d{6}$/.test(code)) return setErr('Le code fait 6 chiffres.');
    setBusy(true);
    try {
      const r = await fetch('/api/auth/mfa', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'verify', code, factorId: qr?.factorId }) });
      if (r.ok) return onDone();
      setCode('');
      setErr(r.status === 429 ? 'Trop d’essais ratés. Réessayez dans 15 minutes.' : 'Code incorrect ou expiré. Saisissez le nouveau code affiché dans l’appli.');
    } catch { setErr('Vérification impossible. Vérifiez internet puis réessayez.'); }
    finally { setBusy(false); }
  }

  return (
    <section className={`${s.card} ${s.login}`}>
      <h1 className={s.h}>{step === 'enroll' ? 'Activez la double vérification' : 'Code de vérification'}</h1>
      <p className={`${s.b6} ${s.muted}`} style={{ marginTop: 'var(--s75)' }}>
        {step === 'enroll'
          ? 'Une seule fois : scannez ce QR code avec une appli d’authentification (Google Authenticator, Microsoft Authenticator, Authy…), puis saisissez le code à 6 chiffres qu’elle affiche.'
          : 'Ouvrez votre appli d’authentification et saisissez le code à 6 chiffres affiché pour ArtDeco.'}
      </p>
      {step === 'enroll' && (
        <div style={{ marginTop: 'var(--s200)', textAlign: 'center' }}>
          {qr ? (
            <>
              <img src={qr.qr} alt="QR code à scanner avec l'appli d'authentification" width={184} height={184} style={{ background: '#fff', borderRadius: 8, padding: 'var(--s75)' }} />
              <p className={`${s.c5} ${s.muted}`} style={{ marginTop: 'var(--s100)' }}>Impossible de scanner ? Saisissez cette clé dans l&apos;appli :</p>
              <p className={`${s.c4} ${s.mono}`} style={{ wordBreak: 'break-all', marginTop: 'var(--s50)' }}>{qr.secret}</p>
            </>
          ) : !err && <div className={s.skel} style={{ height: 184, width: 184, margin: '0 auto' }} />}
        </div>
      )}
      <form onSubmit={submit} noValidate>
        <div className={s.field}>
          <label className={s.c4} htmlFor="mfa-code">Code à 6 chiffres</label>
          <input className={`${s.input} ${s.mono}`} id="mfa-code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code}
            onChange={e => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} autoFocus required />
        </div>
        {err && <p className={`${s.c5} ${s.err}`} role="alert">{err}</p>}
        <div className={s.row} style={{ marginTop: 'var(--s300)' }}>
          <button className={`${s.btn} ${s.dark}`} disabled={busy || (step === 'enroll' && !qr)}><i className="ph ph-shield-check"></i>{busy ? 'Vérification…' : 'Valider'}</button>
          <button type="button" className={s.btn} onClick={onCancel}>Annuler</button>
        </div>
      </form>
    </section>
  );
}
