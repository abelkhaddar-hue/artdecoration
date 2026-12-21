'use client';
/* Rubrique Statistiques : indicateurs et graphiques des demandes de devis (calculés dans le navigateur) */
import { useMemo, useState } from 'react';
import s from './atelier.module.css';
import { type Estimation, totaux } from './devis-calcul';

type Statut = 'nouveau' | 'en cours' | 'traité';
type D = { id: number; created_at: string; ville: string; statut: Statut; config: { W?: number; H?: number; langue?: string; forme?: string } | null; estimation?: Estimation | null };

const BRONZE = '#B28A52';
// Statuts : couleurs validées (daltonisme, contraste) et toujours accompagnées d'un libellé
const STATUTS: [Statut, string, string][] = [['nouveau', 'Nouvelles', '#D19A2E'], ['en cours', 'En cours', '#3D7CC0'], ['traité', 'Traitées', '#2F9A62']];
const FORMES: Record<string, string> = { pilule: 'Pilule', arche: 'Arche', archeInv: 'Arche inversée', ovale: 'Ovale', rect: 'Rectangle arrondi', module: 'Module', geo: 'Géométrique', hexa: 'Hexagone', losange: 'Losange', poisson: 'Écaille de poisson' };

const nf = (n: number, d = 0) => n.toLocaleString('fr-FR', { maximumFractionDigits: d });
const lundi = (d: Date) => { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };

export default function Statistiques({ rows }: { rows: D[] }) {
  const [periode, setPeriode] = useState<'semaines' | 'mois'>('semaines');
  const [hover, setHover] = useState<number | null>(null);

  const st = useMemo(() => {
    const now = new Date();
    const surface = (r: D) => (r.config?.W && r.config?.H ? (r.config.W * r.config.H) / 10000 : 0);
    const ceMois = rows.filter(r => { const d = new Date(r.created_at); return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear(); }).length;
    const estimees = rows.filter(r => r.estimation);
    const montant = estimees.reduce((a, r) => a + totaux(r.estimation as Estimation).ttc, 0);
    const surf = rows.reduce((a, r) => a + surface(r), 0);
    const traitees = rows.filter(r => r.statut === 'traité').length;

    // Évolution : 12 dernières semaines ou 12 derniers mois
    const buckets: { label: string; long: string; n: number }[] = [];
    if (periode === 'semaines') {
      const l0 = lundi(now);
      for (let i = 11; i >= 0; i--) {
        const d = new Date(l0); d.setDate(d.getDate() - i * 7);
        const f = new Date(d); f.setDate(f.getDate() + 7);
        buckets.push({
          label: d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }),
          long: `Semaine du ${d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}`,
          n: rows.filter(r => { const t = new Date(r.created_at); return t >= d && t < f; }).length,
        });
      }
    } else {
      for (let i = 11; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1), f = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
        buckets.push({
          label: d.toLocaleDateString('fr-FR', { month: 'short' }),
          long: d.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }),
          n: rows.filter(r => { const t = new Date(r.created_at); return t >= d && t < f; }).length,
        });
      }
    }

    const compte = (key: (r: D) => string) => {
      const m = new Map<string, number>();
      rows.forEach(r => { const k = key(r); if (k) m.set(k, (m.get(k) || 0) + 1); });
      return [...m.entries()].sort((a, b) => b[1] - a[1]);
    };
    const villes = compte(r => (r.ville || '').trim().replace(/^\w/, c => c.toUpperCase()));
    const villesTop = villes.slice(0, 6);
    const autres = villes.slice(6).reduce((a, [, n]) => a + n, 0);
    if (autres) villesTop.push(['Autres villes', autres]);

    return {
      total: rows.length, nouvelles: rows.filter(r => r.statut === 'nouveau').length, ceMois,
      surf, surfMoy: rows.length ? surf / rows.length : 0, montant, nbEstimees: estimees.length,
      taux: rows.length ? Math.round((traitees / rows.length) * 100) : 0,
      buckets, villes: villesTop,
      statuts: STATUTS.map(([k, l, c]) => ({ k, l, c, n: rows.filter(r => r.statut === k).length })),
      langues: [['Darija', rows.filter(r => r.config?.langue === 'darija').length], ['Français', rows.filter(r => r.config?.langue !== 'darija').length]] as [string, number][],
      formes: compte(r => FORMES[r.config?.forme || ''] || (r.config?.forme ? r.config.forme : '')),
    };
  }, [rows, periode]);

  if (!rows.length)
    return <div className={`${s.card} ${s.empty}`}><i className="ph ph-chart-bar" style={{ fontSize: 32, color: 'var(--faint)' }}></i><p className="title-3" style={{ marginTop: 'var(--s100)' }}>Pas encore de statistiques</p><p className={`${s.b6} ${s.muted}`}>Les graphiques apparaîtront avec les premières demandes de devis.</p></div>;

  // Axe vertical : graduations régulières (0, moitié, haut)
  const step = Math.max(1, Math.ceil(Math.max(...st.buckets.map(b => b.n)) / 2));
  const max = step * 2;
  const ticks = [0, step, max];

  return (
    <div className={s.stats}>
      <div className={s.kpis}>
        <Kpi label="Demandes au total" value={nf(st.total)} />
        <Kpi label="À traiter" value={nf(st.nouvelles)} hint="statut Nouvelle" />
        <Kpi label="Ce mois-ci" value={nf(st.ceMois)} />
        <Kpi label="Taux traité" value={`${st.taux} %`} />
        <Kpi label="Surface demandée" value={`${nf(st.surf, 1)} m²`} hint={`moyenne ${nf(st.surfMoy, 1)} m²`} />
        <Kpi label="Montant des devis estimés" value={st.nbEstimees ? `${nf(Math.round(st.montant))} MAD` : '—'} hint={st.nbEstimees ? `${st.nbEstimees} devis, TTC` : 'aucune estimation enregistrée'} />
      </div>

      <section className={`${s.card} ${s.chart}`} aria-labelledby="ch-evol">
        <div className={s.chartHead}>
          <h2 className="title-3" id="ch-evol">Demandes reçues</h2>
          <div className={s.tabs} role="group" aria-label="Période">
            <button className={s.tab} aria-pressed={periode === 'semaines'} onClick={() => setPeriode('semaines')}>12 semaines</button>
            <button className={s.tab} aria-pressed={periode === 'mois'} onClick={() => setPeriode('mois')}>12 mois</button>
          </div>
        </div>
        <div className={s.columns} onMouseLeave={() => setHover(null)}>
          <div className={s.yAxis} aria-hidden="true">{[...ticks].reverse().map(t => <span key={t}>{t}</span>)}</div>
          <div className={s.plot}>
            {ticks.map(t => <span key={t} className={s.grid0} style={{ bottom: `${(t / max) * 100}%` }} aria-hidden="true" />)}
            {st.buckets.map((b, i) => (
              <div key={i} className={s.colSlot} onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)} onBlur={() => setHover(null)} tabIndex={0}
                aria-label={`${b.long} : ${b.n} demande${b.n > 1 ? 's' : ''}`}>
                <span className={s.col} style={{ height: `${(b.n / max) * 100}%`, background: BRONZE, opacity: hover === null || hover === i ? 1 : 0.45 }}>
                  {hover === i && <span className={s.tip} role="tooltip"><b>{b.n}</b> demande{b.n > 1 ? 's' : ''}<br /><span className={s.muted}>{b.long}</span></span>}
                </span>
              </div>
            ))}
          </div>
          <div />
          <div className={s.xAxis} aria-hidden="true">{st.buckets.map((b, i) => <span key={i}>{i % 2 === 0 || periode === 'mois' ? b.label : ''}</span>)}</div>
        </div>
      </section>

      <div className={s.chartRow}>
        <section className={`${s.card} ${s.chart}`} aria-labelledby="ch-statut">
          <h2 className="title-3" id="ch-statut">Avancement</h2>
          <div className={s.stack} role="img" aria-label={st.statuts.map(x => `${x.l} ${x.n}`).join(', ')}>
            {st.statuts.filter(x => x.n).map(x => <span key={x.k} style={{ flex: x.n, background: x.c }} title={`${x.l} : ${x.n}`} />)}
          </div>
          <ul className={s.legend}>
            {st.statuts.map(x => <li key={x.k}><span className={s.swatch} style={{ background: x.c }} />{x.l}<b>{x.n}</b><span className={s.muted}>{st.total ? Math.round((x.n / st.total) * 100) : 0} %</span></li>)}
          </ul>
        </section>

        <section className={`${s.card} ${s.chart}`} aria-labelledby="ch-langue">
          <h2 className="title-3" id="ch-langue">Langue du client</h2>
          <Bars data={st.langues} total={st.total} />
        </section>
      </div>

      <div className={s.chartRow}>
        <section className={`${s.card} ${s.chart}`} aria-labelledby="ch-ville">
          <h2 className="title-3" id="ch-ville">Villes</h2>
          <Bars data={st.villes} total={st.total} />
        </section>
        <section className={`${s.card} ${s.chart}`} aria-labelledby="ch-forme">
          <h2 className="title-3" id="ch-forme">Formes de pièces</h2>
          <Bars data={st.formes} total={st.total} />
        </section>
      </div>
    </div>
  );
}

function Kpi({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return <div className={s.kpi}><span className={`${s.c5} ${s.muted}`}>{label}</span><b>{value}</b>{hint && <span className={`${s.c5} ${s.muted}`}>{hint}</span>}</div>;
}

/* Barres horizontales d'une seule couleur, valeurs écrites à côté */
function Bars({ data, total }: { data: [string, number][]; total: number }) {
  const max = Math.max(1, ...data.map(([, n]) => n));
  if (!data.length) return <p className={`${s.b6} ${s.muted}`}>Pas encore de données.</p>;
  return (
    <ul className={s.hbars}>
      {data.map(([k, n]) => (
        <li key={k} title={`${k} : ${n} demande${n > 1 ? 's' : ''}`}>
          <span className={s.hlabel}>{k}</span>
          <span className={s.htrack}><span style={{ width: `${(n / max) * 100}%`, background: BRONZE }} /></span>
          <span className={s.hval}><b>{n}</b> <span className={s.muted}>{total ? Math.round((n / total) * 100) : 0} %</span></span>
        </li>
      ))}
    </ul>
  );
}
