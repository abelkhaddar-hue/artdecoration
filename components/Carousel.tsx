'use client';
/* Carrousel horizontal : on glisse au doigt, ou on utilise les flèches. Marche aussi de droite à gauche (darija). */
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';

export default function Carousel({ label, ar, children }: { label: string; ar?: boolean; children: ReactNode }) {
  const track = useRef<HTMLUListElement>(null);
  const [etat, setEtat] = useState({ debut: true, fin: false, part: 0.3, pos: 0 });

  const lire = useCallback(() => {
    const t = track.current;
    if (!t) return;
    const max = t.scrollWidth - t.clientWidth;
    const x = Math.abs(t.scrollLeft); // négatif en darija
    setEtat({ debut: x < 4, fin: x > max - 4, part: t.clientWidth / t.scrollWidth, pos: max > 0 ? Math.min(1, x / max) : 0 });
  }, []);

  useEffect(() => {
    const t = track.current;
    if (!t) return;
    lire();
    let id = 0;
    const onScroll = () => { cancelAnimationFrame(id); id = requestAnimationFrame(lire); };
    t.addEventListener('scroll', onScroll, { passive: true });
    const ro = new ResizeObserver(lire);
    ro.observe(t);
    return () => { t.removeEventListener('scroll', onScroll); ro.disconnect(); cancelAnimationFrame(id); };
  }, [lire]);

  const aller = (sens: 1 | -1) => {
    const t = track.current;
    const carte = t?.firstElementChild as HTMLElement | null;
    if (!t || !carte) return;
    const pas = carte.offsetWidth + (parseFloat(getComputedStyle(t).columnGap) || 0);
    const nb = Math.max(1, Math.floor(t.clientWidth / pas));
    const doux = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    t.scrollBy({ left: sens * (ar ? -1 : 1) * pas * nb, behavior: doux ? 'smooth' : 'auto' });
  };

  return (
    <div className="car" role="group" aria-label={label}>
      <ul className="car-track" ref={track}>{children}</ul>
      <div className="car-nav">
        <div className="car-bar" aria-hidden="true"><span style={{ width: `${etat.part * 100}%`, insetInlineStart: `${etat.pos * (1 - etat.part) * 100}%` }} /></div>
        <button type="button" className="car-btn" onClick={() => aller(-1)} disabled={etat.debut} aria-label={ar ? 'اللي قبل' : 'Modèles précédents'}><i className={`ph ph-caret-${ar ? 'right' : 'left'}`} aria-hidden="true"></i></button>
        <button type="button" className="car-btn" onClick={() => aller(1)} disabled={etat.fin} aria-label={ar ? 'اللي من بعد' : 'Modèles suivants'}><i className={`ph ph-caret-${ar ? 'left' : 'right'}`} aria-hidden="true"></i></button>
      </div>
    </div>
  );
}
