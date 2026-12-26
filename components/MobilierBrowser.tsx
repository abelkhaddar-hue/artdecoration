'use client';
/* Page Mobilier : filtres par catégorie (Tout, Salons, Canapés et fauteuils, Chambre, Chaises)
   et les 4 sections de modèles. Le filtre choisi est gardé dans l'adresse (#salons…) pour pouvoir partager le lien. */
import { useEffect, useState } from 'react';
import { type Lang } from '@/lib/i18n';
import { CATEGORIES, MOB_TXT, catHref } from '@/lib/catalogue';
import ProductCard from '@/components/ProductCard';

export default function MobilierBrowser({ lang }: { lang: Lang }) {
  const M = MOB_TXT[lang];
  const [sel, setSel] = useState<string>('all');
  const total = CATEGORIES.reduce((n, c) => n + c.produits.length, 0);

  useEffect(() => {
    const read = () => {
      const h = decodeURIComponent(location.hash.slice(1));
      setSel(CATEGORIES.some(c => c.slug === h) ? h : 'all');
    };
    read();
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, []);

  // En descendant dans la liste : la barre du haut se cache et seuls les filtres restent collés en haut.
  // En remontant : la barre du haut revient.
  useEffect(() => {
    const root = document.documentElement;
    let last = window.scrollY, ticking = false;
    const update = () => {
      ticking = false;
      const y = window.scrollY;
      const list = document.getElementById('mob-list');
      const past = list ? y > list.offsetTop : false;
      const menuOpen = document.querySelector('.menu-btn')?.getAttribute('aria-expanded') === 'true';
      if (!past || menuOpen || y < last - 4) root.classList.remove('mob-nav-hidden');
      else if (y > last + 4) root.classList.add('mob-nav-hidden');
      last = y;
    };
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); root.classList.remove('mob-nav-hidden'); };
  }, []);

  const pick = (slug: string) => {
    setSel(slug);
    history.replaceState(null, '', slug === 'all' ? location.pathname : `#${slug}`);
    document.getElementById('mob-list')?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  };

  const shown = sel === 'all' ? CATEGORIES : CATEGORIES.filter(c => c.slug === sel);

  return (
    <section className="cat-list mob-list" id="mob-list" aria-label={M.titre}>
      <div className="mob-filters" role="group" aria-label={M.filterLabel}>
        <div className="wrap mob-filters-row">
          <button type="button" className="mob-chip title-4" aria-pressed={sel === 'all'} onClick={() => pick('all')}>
            {M.all} <span className="mob-chip-n num">{total}</span>
          </button>
          {CATEGORIES.map(c => (
            <button key={c.slug} type="button" className="mob-chip title-4" aria-pressed={sel === c.slug} onClick={() => pick(c.slug)}>
              <i className={`ph ${c.icon}`} aria-hidden="true"></i>{c[lang].menu} <span className="mob-chip-n num">{c.produits.length}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="wrap">
        {shown.map(c => (
          <div className="mob-section" key={c.slug} aria-labelledby={`mob-${c.slug}`}>
            <div className="mob-section-head">
              <h2 className="heading-4" id={`mob-${c.slug}`}>{c[lang].titre} <span className="cat-count caption-3 num">{c.produits.length}</span></h2>
              <a className="mob-see button-sm" href={catHref(lang, c.slug)}>{M.see}<i className={`ph ${lang === 'ar' ? 'ph-arrow-left' : 'ph-arrow-right'}`} aria-hidden="true"></i></a>
            </div>
            <p className="body-6 muted mob-section-intro">{c[lang].intro}</p>
            <div className="cat-grid">
              {c.produits.map(p => <ProductCard key={p.img} lang={lang} p={p} level={3} />)}
            </div>
          </div>
        ))}
        <p className="sr-only" aria-live="polite">{sel === 'all' ? `${total} ${M.models}` : `${shown[0]?.produits.length ?? 0} ${M.models}`}</p>
      </div>
    </section>
  );
}
