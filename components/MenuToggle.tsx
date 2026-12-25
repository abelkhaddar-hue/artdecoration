'use client';
/* Ouvre et ferme le menu sur les pages sans le moteur du simulateur (pages mobilier). Même comportement que l'accueil. */
import { useEffect } from 'react';

export default function MenuToggle({ ar = false }: { ar?: boolean }) {
  useEffect(() => {
    const mb = document.querySelector<HTMLButtonElement>('.menu-btn');
    const menu = document.getElementById('menu');
    if (!mb || !menu) return;
    const set = (open: boolean) => {
      mb.setAttribute('aria-expanded', String(open));
      mb.setAttribute('aria-label', open ? (ar ? 'سد القائمة' : 'Fermer le menu') : (ar ? 'حل القائمة' : 'Ouvrir le menu'));
      menu.classList.toggle('open', open);
      menu.setAttribute('aria-hidden', String(!open));
      menu.querySelectorAll('a').forEach((a, i) => { a.style.transitionDelay = open ? Math.min(i * 60, 400) + 'ms' : '0ms'; a.tabIndex = open ? 0 : -1; });
      document.body.style.overflow = open ? 'hidden' : '';
    };
    set(false);
    const onBtn = () => set(mb.getAttribute('aria-expanded') !== 'true');
    const onMenu = (e: MouseEvent) => { if ((e.target as HTMLElement).closest('a')) set(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && menu.classList.contains('open')) set(false); };
    mb.addEventListener('click', onBtn); menu.addEventListener('click', onMenu); addEventListener('keydown', onKey);
    return () => { mb.removeEventListener('click', onBtn); menu.removeEventListener('click', onMenu); removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [ar]);
  return null;
}
