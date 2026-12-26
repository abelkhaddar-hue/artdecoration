/* Page d'accueil Mobilier (FR ou darija) : photo en fond, présentation, filtres et les 4 catégories de modèles. */
import { type Lang } from '@/lib/i18n';
import { WHATSAPP_NUMBER } from '@/lib/contact';
import { CAT_TXT, MOB_TXT, mobHref } from '@/lib/catalogue';
import SiteNav from '@/components/SiteNav';
import SiteFooter from '@/components/SiteFooter';
import MenuToggle from '@/components/MenuToggle';
import MobilierBrowser from '@/components/MobilierBrowser';

export default function MobilierPage({ lang }: { lang: Lang }) {
  const M = MOB_TXT[lang];
  const T = CAT_TXT[lang];
  const other: Lang = lang === 'fr' ? 'ar' : 'fr';
  return (
    <>
      <a className="skip" href="#main">{lang === 'fr' ? 'Aller au contenu' : 'دوز للمحتوى'}</a>
      <SiteNav lang={lang} current="mobilier" langHref={mobHref(other)} />
      <MenuToggle ar={lang === 'ar'} />

      <main id="main" className="cat-page">
        <section className="cat-hero has-bg">
          <div className="cat-hero-bg" aria-hidden="true"><img src="/services/canapes.jpg" alt="" width="1800" height="1800" fetchPriority="high" style={{ objectPosition: 'center 62%' }} /></div>
          <div className="wrap cat-hero-grid no-img">
            <div className="cat-hero-text">
              <p className="box-tag caption-3"><i className="ph ph-couch" aria-hidden="true"></i>Be Interior</p>
              <h1 className="heading-2">{M.titre}</h1>
              <p className="body-3 muted">{M.intro}</p>
            </div>
            <a className="btn btn-wa button-md cat-cta" href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(M.msg)}`} target="_blank" rel="noopener"><i className="ph ph-whatsapp-logo" aria-hidden="true"></i>{T.cta}</a>
          </div>
        </section>

        <MobilierBrowser lang={lang} />
      </main>

      <SiteFooter lang={lang} />
    </>
  );
}
