/* Barre affichée quand l'atelier ajuste la composition d'un client.
   Les boutons sont branchés par lib/artdeco-engine.js (ajusterDemande), qui lit la composition dans data-demande. */
import s from '../atelier.module.css';

export type DemandeSim = { id: number; nom: string; ville: string; motif: string | null; config: { W?: number; H?: number; modifie?: string } | null };

export default function BarreDemande({ d }: { d: DemandeSim }) {
  return (
    <div id="dm-bar" className={s.dmBar} data-demande={JSON.stringify(d)}>
      <div className={s.dmIn}>
        <div>
          <p className="title-4">Composition de {d.nom} · {d.ville}</p>
          <p id="dm-info" className={`${s.c5} ${s.muted}`} role="status">Changez les mesures, la forme, les couleurs ou les pièces, puis enregistrez. Le devis sera recalculé.</p>
        </div>
        <div className={s.row}>
          <button type="button" id="dm-client" className={s.btn}><i className="ph ph-arrow-counter-clockwise" aria-hidden="true"></i>Demande du client</button>
          <a className={s.btn} href={`/atelier?d=${d.id}`}>Annuler</a>
          <button type="button" id="dm-save" className={`${s.btn} ${s.dark}`}><i className="ph ph-floppy-disk" aria-hidden="true"></i>Enregistrer et voir le devis</button>
        </div>
      </div>
    </div>
  );
}
