'use client';
/* Photo produit cliquable : ouvre la photo en grand. Dans la vue en grand, un appui zoome à l'endroit touché
   (et on peut déplacer la photo en glissant), un second appui dézoome. Échap ou la croix ferme. */
import { useEffect, useRef, useState } from 'react';

export default function ProductZoom({ src, alt, ar, className = 'cat-card-im', w, h }: { src: string; alt: string; ar?: boolean; className?: string; w?: number; h?: number }) {
  const [open, setOpen] = useState(false);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const dlg = useRef<HTMLDialogElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const drag = useRef<{ sx: number; sy: number; ox: number; oy: number; moved: boolean } | null>(null);

  useEffect(() => {
    const d = dlg.current;
    if (!d) return;
    if (open && !d.open) { d.showModal(); document.body.style.overflow = 'hidden'; }
    if (!open && d.open) d.close();
  }, [open]);

  const close = () => { setOpen(false); setZoom(null); document.body.style.overflow = ''; btn.current?.focus(); };

  const pct = (e: React.PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 };
  };

  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!zoom) return;
    drag.current = { sx: e.clientX, sy: e.clientY, ox: zoom.x, oy: zoom.y, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const g = drag.current;
    if (!g || !zoom) return;
    const r = e.currentTarget.getBoundingClientRect();
    const dx = e.clientX - g.sx, dy = e.clientY - g.sy;
    if (Math.abs(dx) + Math.abs(dy) > 6) g.moved = true;
    const clamp = (v: number) => Math.min(100, Math.max(0, v));
    setZoom({ x: clamp(g.ox - (dx / r.width) * 100), y: clamp(g.oy - (dy / r.height) * 100) });
  };
  const onUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const g = drag.current;
    drag.current = null;
    if (g?.moved) return;
    setZoom(zoom ? null : pct(e));
  };

  return (
    <>
      <button ref={btn} type="button" className={`${className} zoom-btn`} onClick={() => setOpen(true)} aria-label={ar ? `كبّر التصويرة: ${alt}` : `Agrandir la photo : ${alt}`}>
        <img src={src} alt={alt} loading="lazy" decoding="async" width={w} height={h} />
        <span className="zoom-ic" aria-hidden="true"><i className="ph ph-magnifying-glass-plus"></i></span>
      </button>
      <dialog ref={dlg} className="zoom-dlg" onClose={close} onClick={e => { if (e.target === dlg.current) close(); }} aria-label={alt}>
        {open && (
          <>
            <div className={`zoom-stage${zoom ? ' is-zoomed' : ''}`} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp}>
              <img src={src} alt={alt} draggable={false} style={zoom ? { transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined} />
            </div>
            <p className="zoom-hint caption-4">{zoom ? (ar ? 'جرّ باش تتحرك، ضغطة باش تصغّر' : 'Glissez pour déplacer, touchez pour dézoomer') : (ar ? 'ضغط على التصويرة باش تكبّر' : 'Touchez la photo pour zoomer')}</p>
            <button type="button" className="zoom-close" onClick={close} aria-label={ar ? 'سدّ' : 'Fermer'}><i className="ph ph-x" aria-hidden="true"></i></button>
          </>
        )}
      </dialog>
    </>
  );
}
