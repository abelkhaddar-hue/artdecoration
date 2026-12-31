import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import LandingMarkup from '@/components/LandingMarkup';
import ArtDecoEngine from '@/components/ArtDecoEngine';
import { rest } from '@/lib/supabase';
import s from '../atelier.module.css';
import BarreDemande, { type DemandeSim } from './BarreDemande';

export const metadata: Metadata = { title: 'Simulateur atelier · Be Interior', robots: { index: false } };
export const dynamic = 'force-dynamic';

/* Simulateur complet de l'atelier : réservé à l'administrateur connecté avec la double vérification (2FA). */
export default async function SimulateurAtelier({ searchParams }: { searchParams: Promise<{ demande?: string | string[] }> }) {
  const r = await rest('rpc/is_admin', { method: 'POST', body: '{}' }, true);
  if (!r.ok || (await r.json()) !== true) redirect('/atelier');
  // Composition d'un client à ajuster : /atelier/simulateur?demande=12
  const { demande: id } = await searchParams;
  let demande: DemandeSim | null = null;
  if (typeof id === 'string' && /^\d{1,12}$/.test(id)) {
    const q = await rest(`devis?id=eq.${id}&select=id,nom,ville,motif,config`, {}, true);
    demande = q.ok ? (await q.json())[0] ?? null : null;
    if (!demande) redirect('/atelier');
  }
  return (
    <>
      <div id="atelier-sim" className={s.simBar}>
        <div className={s.simBarIn}>
          <Link className={s.back} href="/"><i className="ph ph-arrow-left" aria-hidden="true"></i>Retour au site</Link>
          <div className={`${s.tabs} ${s.rubriques}`} role="navigation" aria-label="Rubriques">
            <Link className={s.tab} href="/atelier" aria-pressed="false"><i className="ph ph-tray"></i> Demandes</Link>
            <Link className={s.tab} href="/atelier?r=stats" aria-pressed="false"><i className="ph ph-chart-bar"></i> Statistiques</Link>
            <span className={s.tab} aria-pressed="true" aria-current="page"><i className="ph ph-sliders-horizontal"></i> Simulateur</span>
          </div>
        </div>
      </div>
      {demande && <BarreDemande d={demande} />}
      <LandingMarkup />
      <ArtDecoEngine />
    </>
  );
}
