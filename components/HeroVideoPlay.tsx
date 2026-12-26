'use client';
/* Lance la vidéo de l'accueil sur téléphone. Safari iPhone refuse parfois la lecture automatique
   (mode économie d'énergie, chargement lent) : on la relance, puis au premier toucher ou défilement. */
import { useEffect } from 'react';

export default function HeroVideoPlay() {
  useEffect(() => {
    const v = document.querySelector<HTMLVideoElement>('.hero .hero-video');
    if (!v || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    v.muted = true; v.defaultMuted = true; v.playsInline = true;
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', '');
    const evts = ['touchstart', 'pointerdown', 'scroll', 'keydown'] as const;
    const off = () => evts.forEach(e => window.removeEventListener(e, kick));
    const tryPlay = () => v.play().then(off).catch(() => {});
    function kick() { tryPlay(); }
    evts.forEach(e => window.addEventListener(e, kick, { passive: true }));
    if (v.readyState >= 2) tryPlay(); else v.addEventListener('canplay', tryPlay, { once: true });
    tryPlay();
    const onVis = () => { if (!document.hidden && v.paused) tryPlay(); };
    document.addEventListener('visibilitychange', onVis);
    return () => { off(); document.removeEventListener('visibilitychange', onVis); };
  }, []);
  return null;
}
