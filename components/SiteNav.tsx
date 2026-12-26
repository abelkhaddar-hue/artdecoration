/* En-tête et menu communs à l'accueil et aux pages mobilier.
   Sur l'accueil le menu est ouvert/fermé par lib/artdeco-engine.js, ailleurs par MenuToggle. */
import { DICT, type Lang } from '@/lib/i18n';
import { CATEGORIES, catHref, homeOf, mobHref, CAT_TXT } from '@/lib/catalogue';
import { WHATSAPP_NUMBER } from '@/lib/contact';

export default function SiteNav({ lang, current = 'home', langHref }: { lang: Lang; current?: string; langHref?: string }) {
  const t = DICT[lang];
  const home = homeOf(lang);
  const anchor = (h: string) => (current === 'home' ? h : `${home}${h}`);
  const onCat = current === 'mobilier' || CATEGORIES.some(c => c.slug === current);
  const contactMsg = lang === 'ar' ? 'السلام، عندي سؤال على Be Interior.' : 'Bonjour, j’ai une question pour Be Interior.';
  return (
    <>
      <header className="nav" aria-label={t.navAria}>
        <a className="brand" href={current === 'home' ? '#top' : home} aria-label={t.homeAria}><img className="logo-mark" src="/logo-mark.svg" alt="" width="448" height="598" /></a>
        <ul className="meta-nav">
          <li><a className="title-4" href={current === 'home' ? '#top' : home} aria-current={current === 'home' ? 'page' : undefined}>{t.mHome}</a></li>
          <li><a className="title-4" href={mobHref(lang)} aria-current={onCat ? 'page' : undefined}>{CAT_TXT[lang].menuGroup}</a></li>
          <li><a className="title-4" href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(contactMsg)}`} target="_blank" rel="noopener">{lang === 'ar' ? 'اتصل بنا' : 'Contact'}</a></li>
        </ul>
        <a className="lang-link caption-3" href={langHref || t.langHref} hrefLang={lang === 'fr' ? 'ar' : 'fr'} lang={lang === 'fr' ? 'ar' : 'fr'} aria-label={t.langLabel}>{t.langLink}</a>
        <button className="menu-btn" aria-expanded="false" aria-controls="menu" aria-label={t.menuOpen}><span></span><span></span></button>
      </header>

      <nav className="menu" id="menu" aria-label="Menu" aria-hidden="true">
        <ul>
          <li><a className="heading-3" href={anchor('#top')} aria-current={current === 'home' ? 'page' : undefined}>{t.mHome}</a></li>
          <li><a className="heading-3" href={anchor('#composer')}>{t.mComposer}</a></li>
          <li><a className="heading-3" href={anchor('#simulateur')}>{t.mSim}</a></li>
          <li><a className="heading-3" href={anchor('#inspirations')}>{t.mInsp}</a></li>
          <li className="menu-cats">
            <a className="menu-group caption-3 muted" href={mobHref(lang)} aria-current={current === 'mobilier' ? 'page' : undefined}>{CAT_TXT[lang].menuGroup}</a>
            <ul>
              {CATEGORIES.map(c => (
                <li key={c.slug}><a className="heading-6" href={catHref(lang, c.slug)} aria-current={current === c.slug ? 'page' : undefined}>{c[lang].menu}</a></li>
              ))}
            </ul>
          </li>
        </ul>
      </nav>
    </>
  );
}
