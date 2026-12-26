'use client';
/* Rubrique Mobilier (atelier) : tous les modèles avec photo, références, dimensions, description,
   prix catalogue du fournisseur et notre prix de vente (modifiable, enregistré avec les tarifs). */
import { useEffect, useMemo, useState } from 'react';
import s from './atelier.module.css';

type Modele = { ref: string; nom: string; type: string; dims: string; img: string; prix: number; ancien: number | null; desc: string; fournisseur: string };
type Cat = { slug: string; nom: string; modeles: Modele[] };

const nf = (n: number) => n.toLocaleString('fr-FR', { maximumFractionDigits: 0 });

export default function Mobilier({ prix, onSave }: { prix: Record<string, number>; onSave: (p: Record<string, number>) => Promise<boolean> }) {
  const [cats, setCats] = useState<Cat[] | null>(null);
  const [err, setErr] = useState(false);
  const [sel, setSel] = useState('all');
  const [q, setQ] = useState('');
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  async function load() {
    setErr(false); setCats(null);
    try {
      const r = await fetch('/api/mobilier', { cache: 'no-store' });
      if (!r.ok) throw new Error();
      setCats(await r.json());
    } catch { setErr(true); }
  }
  useEffect(() => { load(); }, []);
  useEffect(() => { setDraft(Object.fromEntries(Object.entries(prix).map(([k, v]) => [k, String(v)]))); }, [prix]);

  const all = useMemo(() => (cats ?? []).flatMap(c => c.modeles.map(m => ({ ...m, cat: c.nom }))), [cats]);
  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    return all.filter(m => (sel === 'all' || (cats ?? []).find(c => c.slug === sel)?.nom === m.cat)
      && (!t || [m.ref, m.nom, m.fournisseur, m.type, m.dims].join(' ').toLowerCase().includes(t)));
  }, [all, sel, q, cats]);

  const changed = useMemo(() => {
    const clean = (o: Record<string, string>) => Object.fromEntries(Object.entries(o).filter(([, v]) => v.trim() !== '').map(([k, v]) => [k, Math.round(Number(v.replace(/\s/g, '').replace(',', '.')))]));
    const next = clean(draft);
    const same = JSON.stringify(Object.entries(next).sort()) === JSON.stringify(Object.entries(prix).sort());
    return { next, same, invalid: Object.values(next).some(v => !Number.isFinite(v) || v < 0) };
  }, [draft, prix]);

  async function save() {
    if (changed.invalid) return;
    setSaving(true);
    await onSave(changed.next);
    setSaving(false);
  }

  if (err) return (
    <div className={`${s.card} ${s.empty}`}>
      <p className="title-3">Impossible de charger le mobilier.</p>
      <p className={`${s.b6} ${s.muted}`}>Vérifiez la connexion internet, puis réessayez.</p>
      <button className={s.btn} style={{ marginTop: 'var(--s200)' }} onClick={load}><i className="ph ph-arrow-clockwise"></i>Réessayer</button>
    </div>
  );
  if (!cats) return <div className={s.list}>{[0, 1, 2].map(i => <div key={i} className={s.skel} style={{ height: 120 }} />)}</div>;

  const fixes = Object.keys(prix).length;

  return (
    <section className={s.mob} aria-label="Mobilier">
      <div className={s.mobBar}>
        <div className={s.tabs} role="group" aria-label="Filtrer par catégorie">
          <button className={s.tab} aria-pressed={sel === 'all'} onClick={() => setSel('all')}>Tout <span className={s.muted}>{all.length}</span></button>
          {cats.map(c => (
            <button key={c.slug} className={s.tab} aria-pressed={sel === c.slug} onClick={() => setSel(c.slug)}>{c.nom} <span className={s.muted}>{c.modeles.length}</span></button>
          ))}
        </div>
        <div className={s.row}>
          <input className={`${s.input} ${s.mobSearch}`} type="search" placeholder="Rechercher (nom, réf., fournisseur)" aria-label="Rechercher un modèle" value={q} onChange={e => setQ(e.target.value)} />
          <button className={`${s.btn} ${s.dark}`} onClick={save} disabled={changed.same || changed.invalid || saving}><i className="ph ph-floppy-disk"></i>{saving ? 'Enregistrement…' : 'Enregistrer les prix'}</button>
        </div>
      </div>
      <p className={`${s.c5} ${s.muted}`}>
        Prix en MAD. « Prix catalogue » : prix public du fournisseur Sketch Design. « Notre prix » : votre prix de vente, laissez vide pour reprendre le prix catalogue. {fixes} prix personnalisé{fixes > 1 ? 's' : ''}. Ces informations ne sont visibles que dans l’atelier.
      </p>
      {changed.invalid && <p className={`${s.c5} ${s.err}`}>Un prix n’est pas un nombre valide. Corrigez la case en rouge.</p>}

      {shown.length === 0 ? (
        <div className={`${s.card} ${s.empty}`}><p className="title-3">Aucun modèle trouvé.</p><p className={`${s.b6} ${s.muted}`}>Essayez un autre mot ou choisissez « Tout ».</p></div>
      ) : (
        <ul className={s.mobList}>
          {shown.map(m => {
            const v = draft[m.ref] ?? '';
            const n = Number(v.replace(/\s/g, '').replace(',', '.'));
            const bad = v.trim() !== '' && (!Number.isFinite(n) || n < 0);
            const ecart = v.trim() !== '' && !bad && m.prix ? Math.round(((n - m.prix) / m.prix) * 100) : null;
            return (
              <li key={m.ref} className={`${s.card} ${s.mobItem}`}>
                <div className={s.thumb}><img src={m.img} alt={m.nom} loading="lazy" /></div>
                <div className={s.mobMain}>
                  <div className={s.head}>
                    <div>
                      <p className="title-3">{m.nom} <span className={`${s.c5} ${s.muted} ${s.mono}`}>{m.ref}</span></p>
                      <p className={`${s.c5} ${s.muted}`}>{m.cat} · {m.type}{m.dims && <> · <span className={s.mono}>{m.dims}</span></>}{m.fournisseur && <> · Fournisseur : <b>{m.fournisseur}</b></>}</p>
                    </div>
                  </div>
                  {m.desc && <p className={`${s.b6} ${s.mobDesc}`}>{m.desc}</p>}
                </div>
                <div className={s.mobPrix}>
                  <div>
                    <span className={`${s.c4} ${s.muted}`}>Prix catalogue</span>
                    <b className={s.num}>{m.prix ? `${nf(m.prix)} DH` : '—'}</b>
                    {m.ancien ? <span className={`${s.c5} ${s.muted} ${s.strike}`}>{nf(m.ancien)} DH</span> : null}
                  </div>
                  <label>
                    <span className={`${s.c4} ${s.muted}`}>Notre prix</span>
                    <span className={s.unitWrap}>
                      <input className={`${s.input} ${s.num} ${bad ? s.bad : ''}`} inputMode="numeric" placeholder={m.prix ? nf(m.prix) : ''} value={v} aria-invalid={bad || undefined}
                        aria-label={`Notre prix pour ${m.nom} (${m.ref})`} onChange={e => setDraft({ ...draft, [m.ref]: e.target.value })} />
                      <span className={s.unit}>DH</span>
                    </span>
                    {ecart !== null && <span className={`${s.c5} ${ecart < 0 ? s.neg : s.muted}`}>{ecart > 0 ? '+' : ''}{ecart} % vs catalogue</span>}
                  </label>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
